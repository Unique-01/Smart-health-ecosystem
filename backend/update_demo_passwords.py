#!/usr/bin/env python3
"""
Update demo user passwords to match frontend credentials.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import engine
from app.models import user, health, communication
from app.models.user import User
from app.core.security import get_password_hash
from sqlalchemy.orm import sessionmaker

def update_demo_passwords():
    """Update demo user passwords to match frontend credentials."""
    print("🔐 Updating demo user passwords...")
    
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Update admin password
        admin_user = db.query(User).filter(User.username == "admin").first()
        if admin_user:
            admin_user.hashed_password = get_password_hash("password123")
            print("✅ Updated admin password")
        
        # Update doctor password
        doctor_user = db.query(User).filter(User.username == "doctor").first()
        if doctor_user:
            doctor_user.hashed_password = get_password_hash("password123")
            print("✅ Updated doctor password")
        
        # Update patient password
        patient_user = db.query(User).filter(User.username == "patient").first()
        if patient_user:
            patient_user.hashed_password = get_password_hash("password123")
            print("✅ Updated patient password")
        
        db.commit()
        print("🎉 All demo passwords updated successfully!")
        
        print("\n📋 Updated Demo Credentials:")
        print("  Patient: patient / password123")
        print("  Doctor:  doctor / password123")
        print("  Admin:   admin / password123")
        
    except Exception as e:
        print(f"❌ Error updating passwords: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    update_demo_passwords() 