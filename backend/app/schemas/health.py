from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

# Patient Profile Schemas
class PatientProfileBase(BaseModel):
    blood_type: Optional[str] = None
    genotype: Optional[str] = None
    sickle_cell_type: Optional[str] = None
    diagnosis_date: Optional[datetime] = None
    severity_level: Optional[str] = None
    comorbidities: Optional[List[str]] = None
    allergies: Optional[List[str]] = None
    family_history: Optional[str] = None
    lifestyle_factors: Optional[Dict[str, Any]] = None

class PatientProfileCreate(PatientProfileBase):
    pass

class PatientProfileUpdate(PatientProfileBase):
    pass

class PatientProfileResponse(PatientProfileBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True



# Health Record Schemas
class HealthRecordBase(BaseModel):
    record_type: str
    blood_pressure_systolic: Optional[float] = None
    blood_pressure_diastolic: Optional[float] = None
    heart_rate: Optional[float] = None
    temperature: Optional[float] = None
    oxygen_saturation: Optional[float] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    pain_level: Optional[int] = None
    fatigue_level: Optional[int] = None
    jaundice_level: Optional[int] = None
    swelling_level: Optional[int] = None
    hemoglobin_level: Optional[float] = None
    white_blood_cell_count: Optional[float] = None
    platelet_count: Optional[float] = None
    reticulocyte_count: Optional[float] = None
    symptoms: Optional[List[str]] = None
    symptom_severity: Optional[Dict[str, int]] = None
    notes: Optional[str] = None
    source: Optional[str] = None

class HealthRecordCreate(HealthRecordBase):
    pass

class HealthRecordUpdate(HealthRecordBase):
    pass

class HealthRecordResponse(HealthRecordBase):
    id: int
    user_id: int
    recorded_at: datetime
    
    class Config:
        from_attributes = True

# Medication Schemas
class MedicationBase(BaseModel):
    name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    instructions: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: bool = True
    prescribed_by: Optional[int] = None

class MedicationCreate(MedicationBase):
    pass

class MedicationUpdate(MedicationBase):
    pass

class MedicationResponse(MedicationBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Medication Adherence Schemas
class MedicationAdherenceBase(BaseModel):
    scheduled_time: datetime
    taken_time: Optional[datetime] = None
    is_taken: bool = False
    notes: Optional[str] = None

class MedicationAdherenceCreate(MedicationAdherenceBase):
    medication_id: int

class MedicationAdherenceUpdate(MedicationAdherenceBase):
    pass

class MedicationAdherenceResponse(MedicationAdherenceBase):
    id: int
    medication_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Alert Schemas
class AlertBase(BaseModel):
    alert_type: str
    severity: str
    title: str
    message: str
    is_read: bool = False
    is_acknowledged: bool = False

class AlertCreate(AlertBase):
    user_id: int

class AlertUpdate(BaseModel):
    is_read: Optional[bool] = None
    is_acknowledged: Optional[bool] = None

class AlertResponse(AlertBase):
    id: int
    user_id: int
    created_at: datetime
    acknowledged_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True 