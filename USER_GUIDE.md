# 🏥 Smart Health System - User Guide

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [Prerequisites](#prerequisites)
3. [Installation & Setup](#installation--setup)
4. [Running the System](#running-the-system)
5. [Using the Mobile App](#using-the-mobile-app)
6. [Testing Features](#testing-features)
7. [Troubleshooting](#troubleshooting)

## 🎯 System Overview

The Smart Health System is a comprehensive AI-powered healthcare platform designed specifically for Sickle Cell Disease (SCD) patients. It provides:

- **AI Crisis Prediction**: Machine learning models predict SCD crises using patient data
- **Personalized Education**: AI-driven content recommendations based on patient risk
- **Real-time Monitoring**: WebSocket-based live health tracking and alerts
- **Mobile Application**: Cross-platform app for patients and healthcare providers
- **Secure Communication**: Encrypted data sharing between patients and doctors

## 🔧 Prerequisites

### System Requirements
- **Operating System**: Linux, macOS, or Windows
- **Python**: 3.11+ (3.12 recommended)
- **Node.js**: 18+ 
- **Memory**: 4GB RAM minimum, 8GB recommended
- **Storage**: 2GB free space

### Software Dependencies
- **Git**: For cloning the repository
- **Python Virtual Environment**: For Python dependencies
- **Expo CLI**: For mobile app development
- **Android Studio** (optional): For Android emulator
- **Xcode** (optional): For iOS simulator (macOS only)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd smart-health
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/macOS:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Initialize database
python init_db.py

# Seed educational content
python seed_educational_content.py
```

### 3. Mobile App Setup
```bash
# Navigate to mobile directory
cd ../mobile

# Install dependencies
npm install

# Install Expo CLI globally (if not already installed)
npm install -g @expo/cli
```

## 🏃‍♂️ Running the System

### 1. Start the Backend Server
```bash
# From backend directory with activated venv
cd backend
source venv/bin/activate  # Linux/macOS
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345] using StatReload
INFO:     Started server process [12346]
INFO:     Started server process [12346]
INFO:     Application startup complete.
```

### 2. Start the Mobile App
```bash
# From mobile directory
cd mobile
npm start
```

**Expected Output:**
```
› Metro waiting on exp://192.168.1.100:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web
```

### 3. Access Points
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Mobile App**: Scan QR code with Expo Go app

## 📱 Using the Mobile App

### 1. Initial Setup
1. **Install Expo Go** on your mobile device
2. **Scan QR Code** from the terminal
3. **Authentication**: Enter any test credentials:
   - API Token: `demo_token`
   - User ID: `1`

### 2. App Navigation
- **Home Screen**: Main dashboard with navigation
- **Symptom Tracker**: Report symptoms in real-time
- **Alerts**: View crisis notifications and health updates
- **Medications**: Manage medication reminders
- **Profile**: User settings and preferences

### 3. Real-time Features
- **WebSocket Connection**: Automatic connection to backend
- **Live Updates**: Real-time health monitoring
- **Instant Alerts**: Crisis notifications and recommendations
- **Educational Content**: Personalized learning materials

## 🧪 Testing Features

### 1. Test Crisis Prediction
1. **Submit Symptoms**: Use Symptom Tracker to report symptoms
2. **Monitor Backend**: Watch for ML predictions in backend logs
3. **Check Alerts**: View crisis alerts in mobile app
4. **Educational Content**: Receive personalized recommendations

### 2. Test WebSocket Communication
1. **Connection Status**: Verify WebSocket connection in mobile app
2. **Real-time Updates**: Submit data and watch for instant responses
3. **Error Handling**: Test connection resilience

### 3. Test ML Models
1. **Health Data**: Submit various health parameters
2. **Risk Assessment**: Observe different crisis risk levels
3. **Recommendations**: Check personalized content suggestions

## 🔍 Troubleshooting

### Common Issues

#### Backend Won't Start
```bash
# Check if port is in use
lsof -i :8000
# Kill process if needed
kill -9 <PID>

# Check virtual environment
which python
# Should show path to venv/bin/python
```

#### Mobile App Connection Issues
```bash
# Check backend is running
curl http://localhost:8000/health

# Verify WebSocket endpoint
curl http://localhost:8000/ws

# Check firewall settings
sudo ufw status
```

#### ML Model Errors
```bash
# Check model files exist
ls -la backend/app/ml/models/

# Retrain models if needed
cd backend
python train_ml_models.py
```

#### Database Issues
```bash
# Reset database
cd backend
rm smart_health.db
python init_db.py
python seed_educational_content.py
```

### Performance Optimization
- **Memory Usage**: Monitor with `htop` or `top`
- **Database**: Use SQLite for development, PostgreSQL for production
- **ML Models**: Consider model caching for faster predictions

## 📊 System Monitoring

### Backend Health Check
```bash
curl http://localhost:8000/health
```

### Database Status
```bash
cd backend
python -c "from app.core.database import engine; print('Database connected')"
```

### WebSocket Status
- Check mobile app connection indicator
- Monitor backend logs for connection events

## 🎉 Success Indicators

Your system is working correctly when you see:
- ✅ Backend server running on port 8000
- ✅ Mobile app connects to WebSocket
- ✅ Symptom submission triggers ML predictions
- ✅ Crisis alerts appear in real-time
- ✅ Educational content recommendations
- ✅ Database storing health records and predictions

## 📞 Support

For technical issues:
1. Check the troubleshooting section above
2. Review backend logs for error messages
3. Verify all dependencies are installed
4. Ensure virtual environment is activated
5. Check network connectivity and firewall settings

---

**Happy Testing! 🚀** 