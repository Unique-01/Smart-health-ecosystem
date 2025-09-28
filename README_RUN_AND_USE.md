# Smart Health Platform - Run & User Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Requirements](#system-requirements)
3. [Setup & Installation](#setup--installation)
    - [Backend (FastAPI)](#backend-fastapi)
    - [Frontend (React PWA)](#frontend-react-pwa)
    - [Database Migration & Seeding](#database-migration--seeding)
4. [Running the Application](#running-the-application)
5. [Available Pages & Features](#available-pages--features)
6. [Using the App](#using-the-app)
    - [User Roles & Access](#user-roles--access)
    - [Key Features](#key-features)
    - [Mobile App (PWA)](#mobile-app-pwa)
7. [Troubleshooting](#troubleshooting)
8. [Additional Notes](#additional-notes)

---

## Project Overview

Smart Health is a comprehensive healthcare management system for Sickle Cell Disease (SCD) patients, featuring:
- AI-driven crisis prediction
- Medication adherence tracking
- Personalized educational content
- Real-time alerts and analytics
- Secure patient-doctor communication
- Progressive Web App (PWA) for mobile and desktop

---

## System Requirements

- **Python** 3.8+
- **Node.js** 16+
- **PostgreSQL** (or compatible database)
- **Redis** (for background tasks/notifications)
- **pip** (Python package manager)
- **npm** or **yarn** (Node.js package manager)

---

## Setup & Installation

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

- **Configure Environment:**  
  Copy `env.example` to `.env` and set your database, secret key, and other configs.
  
  **Required Environment Variables:**
  ```bash
  # Database
  DATABASE_URL=postgresql://username:password@localhost:5432/smart_health_db
  
  # Security
  SECRET_KEY=your-super-secret-key-change-this-in-production
  ALGORITHM=HS256
  ACCESS_TOKEN_EXPIRE_MINUTES=30
  REFRESH_TOKEN_EXPIRE_DAYS=7
  
  # CORS
  ALLOWED_HOSTS=["http://localhost:3000", "http://localhost:8080"]
  
  # Redis (optional but recommended)
  REDIS_URL=redis://localhost:6379
  
  # Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Web Push Notifications (optional)
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_EMAIL=admin@smarthealth.com
  ```

- **Database Migration:**  
  ```bash
  # Create database tables (if using SQLAlchemy directly)
  python -c "from app.core.database import engine; from app.models import user, health, communication; user.Base.metadata.create_all(bind=engine); health.Base.metadata.create_all(bind=engine); communication.Base.metadata.create_all(bind=engine)"
  
  # Or if using Alembic:
  # alembic upgrade head
  ```

- **Seed Educational Content:**  
  ```bash
  python seed_educational_content.py
  ```

- **Run Backend Server:**  
  ```bash
  uvicorn app.main:app --reload
  ```
  The API will be available at `http://localhost:8000/api/v1`

---

### 2. Frontend (React PWA)

```bash
cd frontend
npm install
npm start
```
- The app will run at `http://localhost:3000`
- For PWA features, build and serve with HTTPS for full functionality:
  ```bash
  npm run build
  # Serve with a static server, e.g.:
  npx serve -s build
  ```

---

### 3. Database Migration & Seeding

- Make sure PostgreSQL is running and the database is created.
- Run migrations and the seed script as shown above.

---

## Running the Application

1. **Start the backend** (FastAPI server)
2. **Start the frontend** (React app)
3. **Access the app** at [http://localhost:3000](http://localhost:3000)

---

## Available Pages & Features

### **Main Navigation Pages**

#### **For Patients:**
- **Dashboard** (`/dashboard`): Personalized health overview, alerts, and quick actions.
- **Health Records** (`/health-records`): Log and view symptoms, vital signs, and health history.
- **Medications** (`/medications`): View, add, and track medication adherence.
- **Appointments** (`/appointments`): Schedule and view upcoming appointments.
- **Messages** (`/messages`): Secure communication with healthcare providers.
- **Alerts** (`/alerts`): View real-time health, medication, and appointment alerts.
- **Education** (`/education`): Browse and read personalized educational content.
- **Analytics** (`/analytics`): Visualize health trends, medication adherence, and crisis history.
- **Profile** (`/profile`): Manage personal and health profile information.

#### **For Doctors:**
- **Dashboard** (`/doctor/dashboard`): Overview of patients, appointments, and stats.
- **Patients** (`/doctor/patients`): List and manage assigned patients.
- **Messages** (`/messages`): Communicate with patients.
- **Analytics** (`/analytics`): View patient and system analytics.
- **Profile** (`/profile`): Manage doctor profile.

#### **For Admins:**
- **Dashboard** (`/admin/dashboard`): System-wide stats and quick actions.
- **User Management** (`/admin/users`): Manage all users.
- **ML Models** (`/admin/ml-models`): Manage and retrain AI/ML models.
- **Analytics** (`/analytics`): System analytics and reports.
- **Settings/Profile** (`/profile`): Admin profile and settings.

#### **Other Pages:**
- **Login** (`/login`): User authentication.
- **Register** (`/register`): Patient registration.
- **Forgot Password** (`/forgot-password`): Password reset flow.
- **Content Detail** (`/education/content/:contentId`): View and track progress on a specific educational content item.

---

## Using the App

### User Roles & Access

- **Patient:**  
  Log symptoms, view analytics, receive alerts, access educational content, communicate with doctors, and manage medications.
- **Doctor:**  
  View/manage patient data, send messages, view analytics, and manage educational content.
- **Admin:**  
  Full access, including user management and ML model management.

### Key Features

#### 1. **Authentication**
- Register as a patient or log in as a doctor/admin (credentials may be seeded or created by admin).
- JWT-based secure login.

#### 2. **Dashboard**
- Personalized dashboard with health summary, alerts, medication reminders, and quick actions.

#### 3. **Symptom Tracking**
- Patients can log daily symptoms and vital signs.

#### 4. **AI Crisis Prediction**
- The system analyzes health data and predicts SCD crises, alerting patients and doctors.

#### 5. **Medication Management**
- Track prescribed medications, receive reminders, and log adherence.

#### 6. **Educational Content**
- Access personalized articles, videos, and infographics.
- Track learning progress and receive recommendations.

#### 7. **Alerts & Notifications**
- Receive real-time alerts for health risks, medication, and appointments.

#### 8. **Communication Portal**
- Secure messaging between patients and healthcare providers.

#### 9. **Analytics & Visualization**
- Interactive charts for health trends, medication adherence, and crisis history.

#### 10. **PWA Mobile App**
- Install the app on your phone/tablet from the browser (look for “Add to Home Screen”).
- Works offline and supports push notifications.

---

## Mobile App (PWA)

- Open the app in Chrome/Safari/Edge on your mobile device.
- Tap the browser menu and select **“Add to Home Screen”**.
- The app will install like a native app and work offline.

---

## Troubleshooting

- **Backend not starting:**  
  Check database connection and environment variables.
- **Frontend API errors:**  
  Ensure the backend is running and CORS is configured.
- **PWA not installing:**  
  Make sure you’re using HTTPS and the manifest/service worker are present.

---

## Additional Notes

- **Admin/Doctor accounts** may need to be created directly in the database or via an admin interface.
- **Educational content** can be managed by doctors/admins via the backend or a dedicated admin UI.
- **AI/ML models** can be retrained via the admin dashboard or backend endpoints.

---

## Quick Start (All-in-One)

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Set up environment variables
cp env.example .env
# Edit .env with your database and other settings

# Generate VAPID keys for Web Push notifications (optional)
python generate_vapid_keys.py
# Copy the generated keys to your .env file

# Initialize database and seed data
python init_db.py

# Start backend server
uvicorn app.main:app --reload

# Frontend (in a new terminal)
cd frontend
npm install
npm start
```

---

**You’re ready to go!**  
Visit [http://localhost:3000](http://localhost:3000) and log in or register to start using the Smart Health platform.

If you need more detailed instructions for a specific feature or deployment, just ask!

---

## Troubleshooting Common Issues

### Backend Issues
- **Import errors (DoctorProfile, etc.):** The models have been updated. Clear Python cache: `find . -name "*.pyc" -delete`
- **Database connection errors:** Verify PostgreSQL is running and database exists
- **Environment variables:** Ensure all required variables are set in `.env`

### Frontend Issues  
- **API errors:** Check if backend is running on `http://localhost:8000`
- **PWA not installing:** Verify manifest.json and service worker are present
- **Authentication issues:** Check JWT configuration and clear browser storage

### Database Issues
- **Tables not created:** Run the database creation command in the setup section
- **Seed data missing:** Run `python seed_educational_content.py`
- **Connection refused:** Check PostgreSQL service status 

## Mobile app (Expo React Native)

Prerequisites:
- Node 18+
- Expo CLI: `npm i -g expo`
- Android Studio or iOS Xcode installed (or Expo Go on device)

Setup:
1) cd mobile
2) npm install
3) Start backend: from project root run `uvicorn app.main:app --reload` (port 8000)
4) Start mobile: `npm start` and open on Android/iOS or web

Login for WebSocket:
- From Home screen, paste your API `token` (JWT) and `user id`.
- The app connects to `ws://10.0.2.2:8000` for Android emulator. For device, change host in `src/contexts/WebSocketContext.js`.

Screens:
- Symptom Tracker: toggles symptoms and sends to backend in realtime.
- Alerts: displays latest realtime message (e.g., crisis predictions, educational content).
- Medications: placeholder for reminders and list.

Notes:
- Ensure you can authenticate on the web app to obtain a JWT token for testing. You may hardcode `.env` to allow demo tokens (see backend `env.example`). 