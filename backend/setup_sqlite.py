#!/usr/bin/env python3
"""
SQLite3 Database Setup for Smart Health
This script sets up a SQLite database for development/testing.
"""

import os
import sqlite3
from pathlib import Path

def setup_sqlite_database():
    """Set up SQLite database for Smart Health."""
    print("🚀 Setting up Smart Health SQLite Database...")
    
    # Database file path
    db_path = Path("smart_health.db")
    
    # Remove existing database if it exists
    if db_path.exists():
        print("🗑️  Removing existing database...")
        db_path.unlink()
    
    print("🗄️  Creating SQLite database...")
    
    # Create database connection
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Create tables (basic structure)
    print("📋 Creating database tables...")
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username VARCHAR(50) UNIQUE NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            hashed_password VARCHAR(255) NOT NULL,
            full_name VARCHAR(100) NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'patient',
            is_active BOOLEAN DEFAULT TRUE,
            is_verified BOOLEAN DEFAULT FALSE,
            phone_number VARCHAR(20),
            date_of_birth DATETIME,
            gender VARCHAR(10),
            emergency_contact VARCHAR(100),
            emergency_phone VARCHAR(20),
            push_subscription TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Patient profiles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS patient_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            blood_type VARCHAR(5),
            genotype VARCHAR(10),
            sickle_cell_type VARCHAR(50),
            diagnosis_date DATETIME,
            severity_level VARCHAR(20),
            comorbidities TEXT,
            allergies TEXT,
            family_history TEXT,
            lifestyle_factors TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Health records table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS health_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            blood_pressure_systolic INTEGER,
            blood_pressure_diastolic INTEGER,
            heart_rate INTEGER,
            temperature FLOAT,
            oxygen_saturation FLOAT,
            weight FLOAT,
            pain_level INTEGER,
            fatigue_level INTEGER,
            jaundice_level INTEGER,
            swelling_level INTEGER,
            hemoglobin_level FLOAT,
            symptoms TEXT,
            notes TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Medications table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS medications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name VARCHAR(100) NOT NULL,
            dosage VARCHAR(50),
            frequency VARCHAR(50),
            instructions TEXT,
            prescribed_by INTEGER,
            prescribed_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            is_active BOOLEAN DEFAULT TRUE,
            side_effects TEXT,
            contraindications TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id),
            FOREIGN KEY (prescribed_by) REFERENCES users (id)
        )
    ''')
    
    # Alerts table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            alert_type VARCHAR(50) NOT NULL,
            severity VARCHAR(20) NOT NULL,
            title VARCHAR(200) NOT NULL,
            message TEXT NOT NULL,
            is_read BOOLEAN DEFAULT FALSE,
            is_acknowledged BOOLEAN DEFAULT FALSE,
            read_at DATETIME,
            acknowledged_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Educational content table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS educational_content (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(200) NOT NULL,
            content TEXT NOT NULL,
            content_type VARCHAR(50),
            category VARCHAR(50),
            difficulty_level VARCHAR(20),
            target_audience TEXT,
            tags TEXT,
            estimated_read_time INTEGER,
            is_active BOOLEAN DEFAULT TRUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Messages table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender_id INTEGER NOT NULL,
            receiver_id INTEGER NOT NULL,
            subject VARCHAR(200) NOT NULL,
            content TEXT NOT NULL,
            message_type VARCHAR(50) DEFAULT 'general',
            is_read BOOLEAN DEFAULT FALSE,
            is_urgent BOOLEAN DEFAULT FALSE,
            read_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (sender_id) REFERENCES users (id),
            FOREIGN KEY (receiver_id) REFERENCES users (id)
        )
    ''')
    
    # Appointments table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            doctor_id INTEGER NOT NULL,
            appointment_type VARCHAR(100) NOT NULL,
            scheduled_date DATETIME NOT NULL,
            duration_minutes INTEGER DEFAULT 30,
            status VARCHAR(20) DEFAULT 'scheduled',
            notes TEXT,
            symptoms TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id),
            FOREIGN KEY (doctor_id) REFERENCES users (id)
        )
    ''')
    
    # Notifications table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            type VARCHAR(50) NOT NULL,
            title VARCHAR(200) NOT NULL,
            message TEXT NOT NULL,
            data TEXT,
            is_read BOOLEAN DEFAULT FALSE,
            is_sent BOOLEAN DEFAULT FALSE,
            sent_at DATETIME,
            read_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Commit changes
    conn.commit()
    conn.close()
    
    print("✅ SQLite database created successfully!")
    print(f"📁 Database file: {db_path.absolute()}")
    print("")
    print("📝 Update your .env file with this setting:")
    print(f"DATABASE_URL=sqlite:///{db_path.absolute()}")
    print("")
    print("🔗 Next steps:")
    print("1. Copy the DATABASE_URL above to your .env file")
    print("2. Run: python init_db.py")
    print("3. Start the backend: uvicorn app.main:app --reload")

if __name__ == "__main__":
    setup_sqlite_database() 