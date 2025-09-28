from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.user import User
from app.models.health import HealthRecord, PatientProfile, Alert
from app.schemas.health import (
    HealthRecordCreate, HealthRecordResponse, PatientProfileCreate, 
    PatientProfileResponse, AlertResponse
)
from app.services.health_monitoring import health_monitoring_service

router = APIRouter()

@router.post("/records", response_model=HealthRecordResponse)
async def create_health_record(
    record_data: HealthRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new health record."""
    # Only patients can create their own health records
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can create health records"
        )
    
    health_record = HealthRecord(
        user_id=current_user.id,
        **record_data.dict()
    )
    
    db.add(health_record)
    db.commit()
    db.refresh(health_record)
    
    # Trigger health monitoring analysis
    await health_monitoring_service._analyze_patient_health(current_user, db)
    
    return health_record

@router.get("/records", response_model=List[HealthRecordResponse])
async def get_health_records(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    record_type: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get health records for the current user or their patients (for doctors)."""
    query = db.query(HealthRecord)
    
    if current_user.role == "patient":
        # Patients can only see their own records
        query = query.filter(HealthRecord.user_id == current_user.id)
    elif current_user.role == "doctor":
        # Doctors can see their patients' records
        # This would need to be implemented based on doctor-patient relationships
        query = query.filter(HealthRecord.user_id == current_user.id)  # Placeholder
    
    # Apply filters
    if record_type:
        query = query.filter(HealthRecord.record_type == record_type)
    if start_date:
        query = query.filter(HealthRecord.recorded_at >= start_date)
    if end_date:
        query = query.filter(HealthRecord.recorded_at <= end_date)
    
    records = query.order_by(HealthRecord.recorded_at.desc()).offset(skip).limit(limit).all()
    return records

@router.get("/records/{record_id}", response_model=HealthRecordResponse)
async def get_health_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific health record."""
    record = db.query(HealthRecord).filter(HealthRecord.id == record_id).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Health record not found"
        )
    
    # Check permissions
    if current_user.role == "patient" and record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this record"
        )
    
    return record

@router.put("/records/{record_id}", response_model=HealthRecordResponse)
async def update_health_record(
    record_id: int,
    record_data: HealthRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a health record."""
    record = db.query(HealthRecord).filter(HealthRecord.id == record_id).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Health record not found"
        )
    
    # Check permissions
    if current_user.role == "patient" and record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this record"
        )
    
    # Update record
    for field, value in record_data.dict(exclude_unset=True).items():
        setattr(record, field, value)
    
    db.commit()
    db.refresh(record)
    
    return record

@router.delete("/records/{record_id}")
async def delete_health_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a health record."""
    record = db.query(HealthRecord).filter(HealthRecord.id == record_id).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Health record not found"
        )
    
    # Check permissions
    if current_user.role == "patient" and record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this record"
        )
    
    db.delete(record)
    db.commit()
    
    return {"message": "Health record deleted successfully"}

@router.post("/patient-profile", response_model=PatientProfileResponse)
async def create_patient_profile(
    profile_data: PatientProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create or update patient profile."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can create patient profiles"
        )
    
    # Check if profile already exists
    existing_profile = db.query(PatientProfile).filter(
        PatientProfile.user_id == current_user.id
    ).first()
    
    if existing_profile:
        # Update existing profile
        for field, value in profile_data.dict(exclude_unset=True).items():
            setattr(existing_profile, field, value)
        db.commit()
        db.refresh(existing_profile)
        return existing_profile
    else:
        # Create new profile
        profile = PatientProfile(
            user_id=current_user.id,
            **profile_data.dict()
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
        return profile

@router.get("/patient-profile", response_model=PatientProfileResponse)
async def get_patient_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get patient profile."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can access patient profiles"
        )
    
    profile = db.query(PatientProfile).filter(
        PatientProfile.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient profile not found"
        )
    
    return profile

@router.get("/patient-profile/{patient_id}", response_model=PatientProfileResponse)
async def get_patient_profile_by_id(
    patient_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific patient's profile (doctors only)."""
    if current_user.role not in ["doctor", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only doctors and admins can access patient profiles"
        )
    
    # Get the patient user
    patient_user = db.query(User).filter(User.id == patient_id).first()
    if not patient_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Get the patient's profile
    profile = db.query(PatientProfile).filter(
        PatientProfile.user_id == patient_id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient profile not found"
        )
    
    return profile

@router.get("/alerts", response_model=List[AlertResponse])
async def get_alerts(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    alert_type: Optional[str] = None,
    severity: Optional[str] = None,
    is_read: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get alerts for the current user."""
    query = db.query(Alert).filter(Alert.user_id == current_user.id)
    
    # Apply filters
    if alert_type:
        query = query.filter(Alert.alert_type == alert_type)
    if severity:
        query = query.filter(Alert.severity == severity)
    if is_read is not None:
        query = query.filter(Alert.is_read == is_read)
    
    alerts = query.order_by(Alert.created_at.desc()).offset(skip).limit(limit).all()
    return alerts

@router.put("/alerts/{alert_id}/read")
async def mark_alert_read(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark an alert as read."""
    alert = db.query(Alert).filter(
        Alert.id == alert_id,
        Alert.user_id == current_user.id
    ).first()
    
    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found"
        )
    
    alert.is_read = True
    alert.read_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Alert marked as read"}

@router.put("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Acknowledge an alert."""
    alert = db.query(Alert).filter(
        Alert.id == alert_id,
        Alert.user_id == current_user.id
    ).first()
    
    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found"
        )
    
    alert.is_acknowledged = True
    alert.acknowledged_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Alert acknowledged"}

@router.get("/summary")
async def get_health_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get comprehensive health summary for the current user."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can access health summaries"
        )
    
    summary = await health_monitoring_service.get_patient_health_summary(current_user.id, db)
    return summary

@router.get("/vital-signs")
async def get_vital_signs_trends(
    days: int = Query(7, ge=1, le=30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get vital signs trends over time."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can access vital signs"
        )
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    records = db.query(HealthRecord).filter(
        HealthRecord.user_id == current_user.id,
        HealthRecord.recorded_at >= start_date
    ).order_by(HealthRecord.recorded_at.asc()).all()
    
    # Group by date and calculate averages
    trends = {}
    for record in records:
        date_key = record.recorded_at.date().isoformat()
        if date_key not in trends:
            trends[date_key] = {
                'blood_pressure_systolic': [],
                'blood_pressure_diastolic': [],
                'heart_rate': [],
                'temperature': [],
                'oxygen_saturation': [],
                'pain_level': []
            }
        
        if record.blood_pressure_systolic:
            trends[date_key]['blood_pressure_systolic'].append(record.blood_pressure_systolic)
        if record.blood_pressure_diastolic:
            trends[date_key]['blood_pressure_diastolic'].append(record.blood_pressure_diastolic)
        if record.heart_rate:
            trends[date_key]['heart_rate'].append(record.heart_rate)
        if record.temperature:
            trends[date_key]['temperature'].append(record.temperature)
        if record.oxygen_saturation:
            trends[date_key]['oxygen_saturation'].append(record.oxygen_saturation)
        if record.pain_level:
            trends[date_key]['pain_level'].append(record.pain_level)
    
    # Calculate averages
    for date_key in trends:
        for metric in trends[date_key]:
            if trends[date_key][metric]:
                trends[date_key][metric] = sum(trends[date_key][metric]) / len(trends[date_key][metric])
            else:
                trends[date_key][metric] = None
    
    return trends 