from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(String(20), nullable=False, default="patient")  # patient, doctor, admin
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    phone_number = Column(String(20))
    date_of_birth = Column(DateTime)
    gender = Column(String(10))
    emergency_contact = Column(String(100))
    emergency_phone = Column(String(20))
    push_subscription = Column(Text)  # JSON string containing push subscription
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    patient_profile = relationship("PatientProfile", back_populates="user", uselist=False)
    health_records = relationship("HealthRecord", back_populates="user")
    medications = relationship("Medication", foreign_keys="Medication.user_id", back_populates="user")
    prescribed_medications = relationship("Medication", foreign_keys="Medication.prescribed_by", back_populates="prescriber")
    appointments = relationship("Appointment", foreign_keys="Appointment.user_id", back_populates="user")
    doctor_appointments = relationship("Appointment", foreign_keys="Appointment.doctor_id", back_populates="doctor")
    messages_sent = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
    messages_received = relationship("Message", foreign_keys="Message.receiver_id", back_populates="receiver")
    alerts = relationship("Alert", back_populates="user")
    content_progress = relationship("UserContentProgress", back_populates="user")
    content_recommendations = relationship("ContentRecommendation", back_populates="user")
    
    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}', role='{self.role}')>" 