from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.user import User
from app.models.health import Medication, MedicationAdherence
from app.schemas.health import (
    MedicationCreate, MedicationResponse, MedicationAdherenceCreate,
    MedicationAdherenceResponse
)
from app.services.notification_service import notification_service

router = APIRouter()

@router.post("/", response_model=MedicationResponse)
async def create_medication(
    medication_data: MedicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new medication record."""
    # Only patients can create their own medications
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can create medication records"
        )
    
    medication = Medication(
        user_id=current_user.id,
        **medication_data.dict()
    )
    
    db.add(medication)
    db.commit()
    db.refresh(medication)
    
    # Schedule reminders for the medication
    if medication.frequency and medication.start_date:
        await notification_service.schedule_medication_reminders(
            current_user.id, medication.id, medication.frequency, medication.start_date
        )
    
    return medication

@router.get("/", response_model=List[MedicationResponse])
async def get_medications(
    is_active: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get medications for the current user."""
    query = db.query(Medication).filter(Medication.user_id == current_user.id)
    
    if is_active is not None:
        query = query.filter(Medication.is_active == is_active)
    
    medications = query.order_by(Medication.created_at.desc()).all()
    return medications

@router.get("/{medication_id}", response_model=MedicationResponse)
async def get_medication(
    medication_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific medication."""
    medication = db.query(Medication).filter(
        Medication.id == medication_id,
        Medication.user_id == current_user.id
    ).first()
    
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found"
        )
    
    return medication

@router.put("/{medication_id}", response_model=MedicationResponse)
async def update_medication(
    medication_id: int,
    medication_data: MedicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a medication."""
    medication = db.query(Medication).filter(
        Medication.id == medication_id,
        Medication.user_id == current_user.id
    ).first()
    
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found"
        )
    
    # Update medication
    for field, value in medication_data.dict(exclude_unset=True).items():
        setattr(medication, field, value)
    
    db.commit()
    db.refresh(medication)
    
    return medication

@router.delete("/{medication_id}")
async def delete_medication(
    medication_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a medication."""
    medication = db.query(Medication).filter(
        Medication.id == medication_id,
        Medication.user_id == current_user.id
    ).first()
    
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found"
        )
    
    db.delete(medication)
    db.commit()
    
    return {"message": "Medication deleted successfully"}

@router.post("/{medication_id}/adherence", response_model=MedicationAdherenceResponse)
async def record_medication_adherence(
    medication_id: int,
    adherence_data: MedicationAdherenceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Record medication adherence."""
    # Verify medication exists and belongs to user
    medication = db.query(Medication).filter(
        Medication.id == medication_id,
        Medication.user_id == current_user.id
    ).first()
    
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found"
        )
    
    adherence = MedicationAdherence(
        medication_id=medication_id,
        **adherence_data.dict()
    )
    
    db.add(adherence)
    db.commit()
    db.refresh(adherence)
    
    return adherence

@router.get("/{medication_id}/adherence", response_model=List[MedicationAdherenceResponse])
async def get_medication_adherence(
    medication_id: int,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get adherence records for a medication."""
    # Verify medication exists and belongs to user
    medication = db.query(Medication).filter(
        Medication.id == medication_id,
        Medication.user_id == current_user.id
    ).first()
    
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found"
        )
    
    query = db.query(MedicationAdherence).filter(
        MedicationAdherence.medication_id == medication_id
    )
    
    if start_date:
        query = query.filter(MedicationAdherence.scheduled_time >= start_date)
    if end_date:
        query = query.filter(MedicationAdherence.scheduled_time <= end_date)
    
    adherence_records = query.order_by(MedicationAdherence.scheduled_time.desc()).all()
    return adherence_records

@router.get("/adherence/summary")
async def get_adherence_summary(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get medication adherence summary."""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get all active medications
    medications = db.query(Medication).filter(
        Medication.user_id == current_user.id,
        Medication.is_active == True
    ).all()
    
    summary = {}
    
    for medication in medications:
        # Get adherence records for this medication
        adherence_records = db.query(MedicationAdherence).filter(
            MedicationAdherence.medication_id == medication.id,
            MedicationAdherence.scheduled_time >= start_date
        ).all()
        
        if adherence_records:
            total_scheduled = len(adherence_records)
            total_taken = sum(1 for record in adherence_records if record.is_taken)
            adherence_rate = (total_taken / total_scheduled) * 100 if total_scheduled > 0 else 0
            
            summary[medication.name] = {
                'medication_id': medication.id,
                'total_scheduled': total_scheduled,
                'total_taken': total_taken,
                'adherence_rate': round(adherence_rate, 2),
                'missed_doses': total_scheduled - total_taken
            }
        else:
            summary[medication.name] = {
                'medication_id': medication.id,
                'total_scheduled': 0,
                'total_taken': 0,
                'adherence_rate': 0,
                'missed_doses': 0
            }
    
    # Calculate overall adherence
    if summary:
        total_scheduled = sum(med['total_scheduled'] for med in summary.values())
        total_taken = sum(med['total_taken'] for med in summary.values())
        overall_adherence = (total_taken / total_scheduled) * 100 if total_scheduled > 0 else 0
        
        summary['overall'] = {
            'total_scheduled': total_scheduled,
            'total_taken': total_taken,
            'adherence_rate': round(overall_adherence, 2),
            'missed_doses': total_scheduled - total_taken
        }
    
    return summary

@router.put("/{medication_id}/take")
async def take_medication(
    medication_id: int,
    notes: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark medication as taken."""
    # Find the most recent scheduled adherence record that hasn't been taken
    adherence = db.query(MedicationAdherence).filter(
        MedicationAdherence.medication_id == medication_id,
        MedicationAdherence.is_taken == False,
        MedicationAdherence.scheduled_time <= datetime.utcnow()
    ).order_by(MedicationAdherence.scheduled_time.desc()).first()
    
    if not adherence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No pending medication dose found"
        )
    
    # Mark as taken
    adherence.is_taken = True
    adherence.taken_time = datetime.utcnow()
    if notes:
        adherence.notes = notes
    
    db.commit()
    db.refresh(adherence)
    
    return {"message": "Medication marked as taken", "adherence_id": adherence.id}

@router.get("/upcoming")
async def get_upcoming_medications(
    hours: int = Query(24, ge=1, le=168),  # Default to 24 hours, max 1 week
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get upcoming medication doses."""
    end_time = datetime.utcnow() + timedelta(hours=hours)
    
    upcoming = db.query(MedicationAdherence).join(Medication).filter(
        Medication.user_id == current_user.id,
        Medication.is_active == True,
        MedicationAdherence.scheduled_time >= datetime.utcnow(),
        MedicationAdherence.scheduled_time <= end_time,
        MedicationAdherence.is_taken == False
    ).order_by(MedicationAdherence.scheduled_time.asc()).all()
    
    return [
        {
            'id': record.id,
            'medication_name': record.medication.name,
            'medication_id': record.medication_id,
            'scheduled_time': record.scheduled_time,
            'dosage': record.medication.dosage,
            'instructions': record.medication.instructions
        }
        for record in upcoming
    ]

@router.get("/missed")
async def get_missed_medications(
    days: int = Query(7, ge=1, le=30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get missed medication doses."""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    missed = db.query(MedicationAdherence).join(Medication).filter(
        Medication.user_id == current_user.id,
        Medication.is_active == True,
        MedicationAdherence.scheduled_time >= start_date,
        MedicationAdherence.scheduled_time <= datetime.utcnow(),
        MedicationAdherence.is_taken == False
    ).order_by(MedicationAdherence.scheduled_time.desc()).all()
    
    return [
        {
            'id': record.id,
            'medication_name': record.medication.name,
            'medication_id': record.medication_id,
            'scheduled_time': record.scheduled_time,
            'dosage': record.medication.dosage,
            'days_missed': (datetime.utcnow() - record.scheduled_time).days
        }
        for record in missed
    ] 