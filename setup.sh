#!/bin/bash

echo "🚀 Setting up Smart Health - Sickle Cell Disease Management System"
echo "================================================================"

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. You'll need to install it for the database."
    echo "   On Ubuntu/Debian: sudo apt-get install postgresql postgresql-contrib"
    echo "   On macOS: brew install postgresql"
    echo "   On Windows: Download from https://www.postgresql.org/download/"
fi

echo ""
echo "📦 Installing Python dependencies..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cd ..

echo ""
echo "📦 Installing Node.js dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "🔧 Creating environment file..."
if [ ! -f backend/.env ]; then
    cat > backend/.env << EOF
# Database
DATABASE_URL=postgresql://user:password@localhost/smart_health

# Security
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# CORS
ALLOWED_HOSTS=["http://localhost:3000", "http://localhost:8080"]

# Redis
REDIS_URL=redis://localhost:6379

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=

# AI/ML
ML_MODEL_PATH=app/ml/models/
PREDICTION_THRESHOLD=0.7

# File Upload
UPLOAD_DIR=uploads/
MAX_FILE_SIZE=10485760

# Monitoring
HEALTH_CHECK_INTERVAL=300
ALERT_COOLDOWN=3600
EOF
    echo "✅ Created backend/.env file"
else
    echo "⚠️  backend/.env already exists"
fi

echo ""
echo "🗄️  Setting up database..."
echo "Please create a PostgreSQL database named 'smart_health' and update the DATABASE_URL in backend/.env"
echo "Example:"
echo "  createdb smart_health"
echo "  # Then update DATABASE_URL in backend/.env with your credentials"

echo ""
echo "🚀 Starting the application..."
echo ""
echo "To start the backend:"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  uvicorn app.main:app --reload"
echo ""
echo "To start the frontend:"
echo "  cd frontend"
echo "  npm start"
echo ""
echo "📱 The application will be available at:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:8000"
echo "  API Documentation: http://localhost:8000/docs"
echo ""
echo "🔑 Demo credentials:"
echo "  Patient: patient / password123"
echo "  Doctor: doctor / password123"
echo "  Admin: admin / password123"
echo ""
echo "✅ Setup complete! Follow the instructions above to start the application." 