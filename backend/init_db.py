#!/usr/bin/env python3
"""
Database initialization script for Smart Health platform.
This script creates all database tables and seeds initial data.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import engine
from app.models import user, health, communication
from app.models.user import User
from app.models.health import EducationalContent
from app.core.security import get_password_hash
from sqlalchemy.orm import sessionmaker

def init_database():
    """Initialize the database with all tables."""
    print("Creating database tables...")
    
    # Create all tables
    user.Base.metadata.create_all(bind=engine)
    health.Base.metadata.create_all(bind=engine)
    communication.Base.metadata.create_all(bind=engine)
    
    print("✅ Database tables created successfully!")

def seed_initial_data():
    """Seed initial data including admin user and educational content."""
    print("Seeding initial data...")
    
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Create admin user if it doesn't exist
        admin_user = db.query(User).filter(User.email == "admin@smarthealth.com").first()
        if not admin_user:
            admin_user = User(
                username="admin",
                email="admin@smarthealth.com",
                hashed_password=get_password_hash("admin123"),
                full_name="System Administrator",
                role="admin",
                is_active=True,
                is_verified=True
            )
            db.add(admin_user)
            print("✅ Admin user created (email: admin@smarthealth.com, password: admin123)")
        
        # Create sample doctor user
        doctor_user = db.query(User).filter(User.email == "doctor@smarthealth.com").first()
        if not doctor_user:
            doctor_user = User(
                username="doctor",
                email="doctor@smarthealth.com",
                hashed_password=get_password_hash("doctor123"),
                full_name="Dr. John Smith",
                role="doctor",
                is_active=True,
                is_verified=True
            )
            db.add(doctor_user)
            print("✅ Doctor user created (email: doctor@smarthealth.com, password: doctor123)")
        
        # Create sample patient user
        patient_user = db.query(User).filter(User.email == "patient@smarthealth.com").first()
        if not patient_user:
            patient_user = User(
                username="patient",
                email="patient@smarthealth.com",
                hashed_password=get_password_hash("patient123"),
                full_name="Jane Doe",
                role="patient",
                is_active=True,
                is_verified=True
            )
            db.add(patient_user)
            print("✅ Patient user created (email: patient@smarthealth.com, password: patient123)")
        
        db.commit()
        
        # Seed educational content
        print("Seeding educational content...")
        from seed_educational_content import seed_educational_content
        seed_educational_content()
        
        print("✅ Initial data seeded successfully!")
        
    except Exception as e:
        print(f"❌ Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

def main():
    """Main function to initialize the database."""
    print("🚀 Initializing Smart Health Database...")
    print("=" * 50)
    
    try:
        init_database()
        seed_initial_data()
        
        print("=" * 50)
        print("🎉 Database initialization completed successfully!")
        print("\n📋 Default Users Created:")
        print("  Admin:    admin@smarthealth.com / admin123")
        print("  Doctor:   doctor@smarthealth.com / doctor123")
        print("  Patient:  patient@smarthealth.com / patient123")
        print("\n🔗 You can now start the application:")
        print("  Backend:  uvicorn app.main:app --reload")
        print("  Frontend: npm start")
        
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main() 