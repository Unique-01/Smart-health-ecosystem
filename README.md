# Smart Health - Sickle Cell Disease Management System

A comprehensive healthcare management system designed specifically for sickle cell disease patients, featuring AI-driven health monitoring, medication adherence tracking, and secure patient-doctor communication.

## 🏥 Features

### Core Functionality
- **User Authentication & Role-Based Access Control**: Secure login for patients, doctors, and administrators
- **AI-Driven Health Monitoring**: Real-time health data analysis using multiple ML algorithms
- **Medication Adherence Tracking**: Smart reminders and compliance monitoring
- **Patient-Doctor Communication Portal**: Secure messaging and consultation system
- **Data Visualization Dashboard**: Interactive charts and analytics for health trends

### AI/ML Components
- **Random Forest Classifier**: For crisis prediction and risk assessment
- **LSTM Networks**: Time-series analysis of health parameters
- **K-Means Clustering**: Patient segmentation and pattern recognition
- **Naïve Bayes Algorithm**: Symptom classification and diagnosis support

### Mobile Features
- **Symptom Tracking**: Real-time symptom logging and monitoring
- **Medication Reminders**: Smart notification system
- **Crisis Alerts**: AI-powered early warning system
- **Educational Content**: Personalized learning materials

## 🏗️ Architecture

```
smart-health/
├── backend/                 # Python FastAPI backend
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── core/           # Core configurations
│   │   ├── models/         # Database models
│   │   ├── services/       # Business logic
│   │   └── ml/             # AI/ML modules
├── frontend/               # React web dashboard
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   └── services/       # API services
├── mobile/                 # Flutter mobile app
│   ├── lib/
│   │   ├── screens/        # App screens
│   │   ├── widgets/        # Reusable widgets
│   │   └── services/       # API integration
└── docs/                   # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Flutter SDK
- PostgreSQL
- Redis

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Mobile App Setup
```bash
cd mobile
flutter pub get
flutter run
```

## 🔐 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- End-to-end encryption for messages
- HIPAA-compliant data handling
- Secure API endpoints with rate limiting

## 📊 AI/ML Pipeline

1. **Data Collection**: Patient symptoms, vital signs, medication intake
2. **Preprocessing**: Data cleaning and feature engineering
3. **Model Training**: Multiple algorithms for different prediction tasks
4. **Real-time Inference**: Live health monitoring and alert generation
5. **Continuous Learning**: Model retraining with new data

## 🤝 Contributing

This is a final year project. Please follow the coding standards and documentation guidelines.

## 📄 License

This project is for educational purposes. 