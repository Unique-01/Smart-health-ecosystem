#!/bin/bash

# Smart Health Database Setup Script
echo "🚀 Setting up Smart Health Database..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install it first:"
    echo "   Ubuntu/Debian: sudo apt-get install postgresql postgresql-contrib"
    echo "   CentOS/RHEL: sudo yum install postgresql postgresql-server"
    echo "   macOS: brew install postgresql"
    echo "   Windows: Download from https://www.postgresql.org/download/windows/"
    exit 1
fi

# Check if PostgreSQL service is running
if ! pg_isready -q; then
    echo "❌ PostgreSQL service is not running. Please start it:"
    echo "   Ubuntu/Debian: sudo systemctl start postgresql"
    echo "   CentOS/RHEL: sudo systemctl start postgresql"
    echo "   macOS: brew services start postgresql"
    exit 1
fi

# Database configuration
DB_NAME="smart_health_db"
DB_USER="smart_health_user"
DB_PASSWORD="smart_health_password"

echo "📋 Database Configuration:"
echo "   Database Name: $DB_NAME"
echo "   Database User: $DB_USER"
echo "   Database Password: $DB_PASSWORD"
echo ""

# Create database user
echo "👤 Creating database user..."
sudo -u postgres psql -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null || echo "User already exists or error occurred"

# Create database
echo "🗄️  Creating database..."
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;" 2>/dev/null || echo "Database already exists or error occurred"

# Grant privileges
echo "🔐 Granting privileges..."
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" 2>/dev/null || echo "Privileges already granted or error occurred"

echo ""
echo "✅ Database setup completed!"
echo ""
echo "📝 Update your .env file with these settings:"
echo "DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME"
echo ""
echo "🔗 Next steps:"
echo "1. Copy the DATABASE_URL above to your .env file"
echo "2. Run: python init_db.py"
echo "3. Start the backend: uvicorn app.main:app --reload" 