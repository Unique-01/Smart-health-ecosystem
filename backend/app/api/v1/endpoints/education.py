from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional, Dict
from datetime import datetime, timedelta
import json

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.user import User
from app.models.health import EducationalContent, UserContentProgress, ContentRecommendation, PatientProfile

router = APIRouter()

@router.get("/content")
async def get_educational_content(
    category: Optional[str] = None,
    content_type: Optional[str] = None,
    difficulty_level: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get educational content with optional filtering."""
    query = db.query(EducationalContent).filter(EducationalContent.is_active == True)
    
    if category:
        query = query.filter(EducationalContent.category == category)
    if content_type:
        query = query.filter(EducationalContent.content_type == content_type)
    if difficulty_level:
        query = query.filter(EducationalContent.difficulty_level == difficulty_level)
    
    # Filter by target audience
    query = query.filter(EducationalContent.target_audience.contains([current_user.role]))
    
    content = query.offset(skip).limit(limit).all()
    
    return [
        {
            "id": item.id,
            "title": item.title,
            "content_type": item.content_type,
            "category": item.category,
            "difficulty_level": item.difficulty_level,
            "estimated_read_time": item.estimated_read_time,
            "tags": item.tags,
            "created_at": item.created_at.isoformat()
        }
        for item in content
    ]

@router.get("/content/{content_id}")
async def get_content_detail(
    content_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get detailed educational content."""
    content = db.query(EducationalContent).filter(
        and_(
            EducationalContent.id == content_id,
            EducationalContent.is_active == True
        )
    ).first()
    
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    # Check if user has access to this content
    if current_user.role not in content.target_audience:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this content"
        )
    
    # Get user's progress for this content
    progress = db.query(UserContentProgress).filter(
        and_(
            UserContentProgress.user_id == current_user.id,
            UserContentProgress.content_id == content_id
        )
    ).first()
    
    return {
        "id": content.id,
        "title": content.title,
        "content": content.content,
        "content_type": content.content_type,
        "category": content.category,
        "difficulty_level": content.difficulty_level,
        "estimated_read_time": content.estimated_read_time,
        "tags": content.tags,
        "created_at": content.created_at.isoformat(),
        "user_progress": {
            "progress_percentage": progress.progress_percentage if progress else 0,
            "is_completed": progress.is_completed if progress else False,
            "time_spent": progress.time_spent if progress else 0,
            "quiz_score": progress.quiz_score if progress else None
        } if progress else None
    }

@router.post("/content/{content_id}/progress")
async def update_content_progress(
    content_id: int,
    progress_data: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's progress on educational content."""
    # Verify content exists
    content = db.query(EducationalContent).filter(
        and_(
            EducationalContent.id == content_id,
            EducationalContent.is_active == True
        )
    ).first()
    
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    # Get or create progress record
    progress = db.query(UserContentProgress).filter(
        and_(
            UserContentProgress.user_id == current_user.id,
            UserContentProgress.content_id == content_id
        )
    ).first()
    
    if not progress:
        progress = UserContentProgress(
            user_id=current_user.id,
            content_id=content_id
        )
        db.add(progress)
    
    # Update progress
    if 'progress_percentage' in progress_data:
        progress.progress_percentage = progress_data['progress_percentage']
    
    if 'time_spent' in progress_data:
        progress.time_spent = progress_data['time_spent']
    
    if 'quiz_score' in progress_data:
        progress.quiz_score = progress_data['quiz_score']
    
    # Check if content is completed
    if progress.progress_percentage >= 100:
        progress.is_completed = True
        progress.completed_at = datetime.utcnow()
    
    progress.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(progress)
    
    return {
        "message": "Progress updated successfully",
        "progress": {
            "progress_percentage": progress.progress_percentage,
            "is_completed": progress.is_completed,
            "time_spent": progress.time_spent,
            "quiz_score": progress.quiz_score
        }
    }

@router.get("/recommendations")
async def get_personalized_recommendations(
    limit: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get personalized educational content recommendations."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can get personalized recommendations"
        )
    
    # Get patient profile for personalization
    patient_profile = db.query(PatientProfile).filter(
        PatientProfile.user_id == current_user.id
    ).first()
    
    # Get user's completed content
    completed_content_ids = db.query(UserContentProgress.content_id).filter(
        and_(
            UserContentProgress.user_id == current_user.id,
            UserContentProgress.is_completed == True
        )
    ).all()
    completed_ids = [item[0] for item in completed_content_ids]
    
    # Get recommendations based on patient profile and health data
    recommendations = []
    
    # 1. Get content based on patient's severity level
    if patient_profile and patient_profile.severity_level:
        severity_content = db.query(EducationalContent).filter(
            and_(
                EducationalContent.is_active == True,
                EducationalContent.target_audience.contains(["patient"]),
                EducationalContent.category == "crisis_management" if patient_profile.severity_level == "severe" else "general",
                ~EducationalContent.id.in_(completed_ids)
            )
        ).limit(limit // 2).all()
        recommendations.extend(severity_content)
    
    # 2. Get content based on comorbidities
    if patient_profile and patient_profile.comorbidities:
        comorbidity_content = db.query(EducationalContent).filter(
            and_(
                EducationalContent.is_active == True,
                EducationalContent.target_audience.contains(["patient"]),
                EducationalContent.category == "lifestyle",
                ~EducationalContent.id.in_(completed_ids)
            )
        ).limit(limit // 4).all()
        recommendations.extend(comorbidity_content)
    
    # 3. Fill remaining slots with general content
    remaining_limit = limit - len(recommendations)
    if remaining_limit > 0:
        general_content = db.query(EducationalContent).filter(
            and_(
                EducationalContent.is_active == True,
                EducationalContent.target_audience.contains(["patient"]),
                ~EducationalContent.id.in_(completed_ids + [r.id for r in recommendations])
            )
        ).limit(remaining_limit).all()
        recommendations.extend(general_content)
    
    return [
        {
            "id": item.id,
            "title": item.title,
            "content_type": item.content_type,
            "category": item.category,
            "difficulty_level": item.difficulty_level,
            "estimated_read_time": item.estimated_read_time,
            "tags": item.tags,
            "recommendation_reason": "Based on your health profile"
        }
        for item in recommendations
    ]

@router.get("/progress/summary")
async def get_learning_progress_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's learning progress summary."""
    # Get all user's content progress
    progress_records = db.query(UserContentProgress).filter(
        UserContentProgress.user_id == current_user.id
    ).all()
    
    # Get total content count
    total_content = db.query(EducationalContent).filter(
        and_(
            EducationalContent.is_active == True,
            EducationalContent.target_audience.contains([current_user.role])
        )
    ).count()
    
    # Calculate statistics
    completed_count = sum(1 for record in progress_records if record.is_completed)
    in_progress_count = sum(1 for record in progress_records if not record.is_completed and record.progress_percentage > 0)
    total_time_spent = sum(record.time_spent or 0 for record in progress_records)
    
    # Get progress by category
    category_progress = {}
    for record in progress_records:
        if record.content and record.content.category:
            category = record.content.category
            if category not in category_progress:
                category_progress[category] = {
                    "total": 0,
                    "completed": 0,
                    "in_progress": 0
                }
            category_progress[category]["total"] += 1
            if record.is_completed:
                category_progress[category]["completed"] += 1
            elif record.progress_percentage > 0:
                category_progress[category]["in_progress"] += 1
    
    return {
        "total_content": total_content,
        "completed_count": completed_count,
        "in_progress_count": in_progress_count,
        "not_started_count": total_content - completed_count - in_progress_count,
        "completion_rate": round((completed_count / total_content) * 100, 2) if total_content > 0 else 0,
        "total_time_spent_minutes": round(total_time_spent / 60, 2),
        "category_progress": category_progress,
        "recent_activity": [
            {
                "content_id": record.content_id,
                "content_title": record.content.title if record.content else "Unknown",
                "progress_percentage": record.progress_percentage,
                "updated_at": record.updated_at.isoformat()
            }
            for record in sorted(progress_records, key=lambda x: x.updated_at, reverse=True)[:5]
        ]
    }

@router.get("/categories")
async def get_content_categories(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get available content categories with counts."""
    categories = db.query(
        EducationalContent.category,
        func.count(EducationalContent.id).label('count')
    ).filter(
        and_(
            EducationalContent.is_active == True,
            EducationalContent.target_audience.contains([current_user.role])
        )
    ).group_by(EducationalContent.category).all()
    
    return [
        {
            "category": category,
            "count": count,
            "description": get_category_description(category)
        }
        for category, count in categories
    ]

def get_category_description(category: str) -> str:
    """Get description for content category."""
    descriptions = {
        "general": "General information about sickle cell disease",
        "medication": "Information about medications and treatment",
        "lifestyle": "Lifestyle tips and healthy living advice",
        "crisis_management": "How to manage and prevent sickle cell crises",
        "nutrition": "Diet and nutrition guidelines",
        "exercise": "Safe exercise and physical activity",
        "mental_health": "Mental health and emotional well-being",
        "family_planning": "Family planning and genetic counseling"
    }
    return descriptions.get(category, "Educational content")

@router.post("/content")
async def create_educational_content(
    content_data: Dict,
    current_user: User = Depends(require_roles(["admin", "doctor"])),
    db: Session = Depends(get_db)
):
    """Create new educational content (admin/doctor only)."""
    content = EducationalContent(
        title=content_data["title"],
        content=content_data["content"],
        content_type=content_data["content_type"],
        category=content_data["category"],
        difficulty_level=content_data.get("difficulty_level"),
        target_audience=content_data.get("target_audience", ["patient"]),
        tags=content_data.get("tags", []),
        estimated_read_time=content_data.get("estimated_read_time")
    )
    
    db.add(content)
    db.commit()
    db.refresh(content)
    
    return {
        "message": "Educational content created successfully",
        "content_id": content.id
    }

@router.put("/content/{content_id}")
async def update_educational_content(
    content_id: int,
    content_data: Dict,
    current_user: User = Depends(require_roles(["admin", "doctor"])),
    db: Session = Depends(get_db)
):
    """Update educational content (admin/doctor only)."""
    content = db.query(EducationalContent).filter(EducationalContent.id == content_id).first()
    
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    # Update fields
    for field, value in content_data.items():
        if hasattr(content, field):
            setattr(content, field, value)
    
    content.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(content)
    
    return {"message": "Educational content updated successfully"} 