from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class PatientProfile(Base):
	__tablename__ = "patient_profiles"
	
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
	blood_type = Column(String(5))
	genotype = Column(String(10))  # AA, AS, SS, etc.
	sickle_cell_type = Column(String(50))  # Type of SCD
	diagnosis_date = Column(DateTime)
	severity_level = Column(String(20))  # mild, moderate, severe
	comorbidities = Column(JSON)  # List of other conditions
	allergies = Column(JSON)  # List of allergies
	family_history = Column(Text)
	lifestyle_factors = Column(JSON)  # smoking, alcohol, exercise
	created_at = Column(DateTime(timezone=True), server_default=func.now())
	updated_at = Column(DateTime(timezone=True), onupdate=func.now())
	
	# Relationships
	user = relationship("User", back_populates="patient_profile")
	
	def __repr__(self):
		return f"<PatientProfile(id={self.id}, user_id={self.user_id})>"

class HealthRecord(Base):
	__tablename__ = "health_records"
	
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
	recorded_at = Column(DateTime(timezone=True), server_default=func.now())
	
	# Record metadata and flexible payloads
	record_type = Column(String(50))  # patient_reported, symptom_report, device_sync, etc.
	data = Column(JSON)  # raw payload for extensibility (symptoms, device data)
	predictions = Column(JSON)  # model outputs associated with this record
	
	# Vital signs
	blood_pressure_systolic = Column(Integer)
	blood_pressure_diastolic = Column(Integer)
	heart_rate = Column(Integer)
	temperature = Column(Float)
	oxygen_saturation = Column(Float)
	weight = Column(Float)
	
	# SCD-specific symptoms
	pain_level = Column(Integer)  # 1-10 scale
	fatigue_level = Column(Integer)  # 1-10 scale
	jaundice_level = Column(Integer)  # 1-10 scale
	swelling_level = Column(Integer)  # 1-10 scale
	hemoglobin_level = Column(Float)
	
	# Additional notes
	symptoms = Column(Text)
	notes = Column(Text)
	
	# Relationships
	user = relationship("User", back_populates="health_records")
	
	def __repr__(self):
		return f"<HealthRecord(id={self.id}, user_id={self.user_id}, recorded_at={self.recorded_at})>"

class Medication(Base):
	__tablename__ = "medications"
	
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
	name = Column(String(100), nullable=False)
	dosage = Column(String(50))
	frequency = Column(String(50))  # daily, twice daily, etc.
	instructions = Column(Text)
	prescribed_by = Column(Integer, ForeignKey("users.id"))
	prescribed_date = Column(DateTime(timezone=True), server_default=func.now())
	is_active = Column(Boolean, default=True)
	side_effects = Column(JSON)
	contraindications = Column(JSON)
	
	# Relationships
	user = relationship("User", foreign_keys=[user_id], back_populates="medications")
	prescriber = relationship("User", foreign_keys=[prescribed_by], back_populates="prescribed_medications")
	adherence_records = relationship("MedicationAdherence", back_populates="medication")
	
	def __repr__(self):
		return f"<Medication(id={self.id}, name={self.name}, user_id={self.user_id})>"

class MedicationAdherence(Base):
	__tablename__ = "medication_adherence"
	
	id = Column(Integer, primary_key=True, index=True)
	medication_id = Column(Integer, ForeignKey("medications.id"), nullable=False)
	scheduled_time = Column(DateTime(timezone=True), nullable=False)
	taken_time = Column(DateTime(timezone=True))
	is_taken = Column(Boolean, default=False)
	notes = Column(Text)
	
	# Relationships
	medication = relationship("Medication", back_populates="adherence_records")
	
	def __repr__(self):
		return f"<MedicationAdherence(id={self.id}, medication_id={self.medication_id}, is_taken={self.is_taken})>"

class Alert(Base):
	__tablename__ = "alerts"
	
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
	alert_type = Column(String(50), nullable=False)  # crisis_prediction, medication, appointment, etc.
	severity = Column(String(20), nullable=False)  # low, medium, high, critical
	title = Column(String(200), nullable=False)
	message = Column(Text, nullable=False)
	is_read = Column(Boolean, default=False)
	is_acknowledged = Column(Boolean, default=False)
	read_at = Column(DateTime(timezone=True))
	acknowledged_at = Column(DateTime(timezone=True))
	created_at = Column(DateTime(timezone=True), server_default=func.now())
	
	# Relationships
	user = relationship("User", back_populates="alerts")
	
	def __repr__(self):
		return f"<Alert(id={self.id}, user_id={self.user_id}, alert_type={self.alert_type}, severity={self.severity})>"

class EducationalContent(Base):
	__tablename__ = "educational_content"
	
	id = Column(Integer, primary_key=True, index=True)
	title = Column(String(200), nullable=False)
	content = Column(Text, nullable=False)
	content_type = Column(String(50), nullable=False)  # article, video, infographic, quiz
	category = Column(String(50), nullable=False)  # general, medication, lifestyle, crisis_management
	difficulty_level = Column(String(20))  # beginner, intermediate, advanced
	target_audience = Column(JSON)  # ["patient", "caregiver", "doctor"]
	tags = Column(JSON)  # List of tags for categorization
	estimated_read_time = Column(Integer)  # in minutes
	is_active = Column(Boolean, default=True)
	created_at = Column(DateTime(timezone=True), server_default=func.now())
	updated_at = Column(DateTime(timezone=True), onupdate=func.now())
	
	def __repr__(self):
		return f"<EducationalContent(id={self.id}, title={self.title}, category={self.category})>"

class UserContentProgress(Base):
	__tablename__ = "user_content_progress"
	
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
	content_id = Column(Integer, ForeignKey("educational_content.id"), nullable=False)
	progress_percentage = Column(Float, default=0.0)  # 0-100
	is_completed = Column(Boolean, default=False)
	completed_at = Column(DateTime(timezone=True))
	time_spent = Column(Integer)  # in seconds
	quiz_score = Column(Float)  # for quiz-type content
	created_at = Column(DateTime(timezone=True), server_default=func.now())
	updated_at = Column(DateTime(timezone=True), onupdate=func.now())
	
	# Relationships
	user = relationship("User", back_populates="content_progress")
	content = relationship("EducationalContent")
	
	def __repr__(self):
		return f"<UserContentProgress(id={self.id}, user_id={self.user_id}, content_id={self.content_id}, progress={self.progress_percentage})>"

class ContentRecommendation(Base):
	__tablename__ = "content_recommendations"
	
	id = Column(Integer, primary_key=True, index=True)
	user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
	content_id = Column(Integer, ForeignKey("educational_content.id"), nullable=False)
	recommendation_reason = Column(String(200))  # Why this content was recommended
	priority_score = Column(Float)  # 0-1 score for recommendation priority
	is_viewed = Column(Boolean, default=False)
	viewed_at = Column(DateTime(timezone=True))
	created_at = Column(DateTime(timezone=True), server_default=func.now())
	
	# Relationships
	user = relationship("User", back_populates="content_recommendations")
	content = relationship("EducationalContent")
	
	def __repr__(self):
		return f"<ContentRecommendation(id={self.id}, user_id={self.user_id}, content_id={self.content_id})>" 