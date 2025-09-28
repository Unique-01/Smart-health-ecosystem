# Database Setup Guide

## Option 1: PostgreSQL (Recommended for Production)

### Quick Setup
```bash
# Run the PostgreSQL setup script
./setup_database.sh
```

### Manual Setup
1. **Install PostgreSQL:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   
   # CentOS/RHEL
   sudo yum install postgresql postgresql-server
   
   # macOS
   brew install postgresql
   ```

2. **Start PostgreSQL service:**
   ```bash
   # Ubuntu/Debian
   sudo systemctl start postgresql
   
   # CentOS/RHEL
   sudo systemctl start postgresql
   
   # macOS
   brew services start postgresql
   ```

3. **Create database and user:**
   ```bash
   sudo -u postgres psql
   
   CREATE USER smart_health_user WITH PASSWORD 'smart_health_password';
   CREATE DATABASE smart_health_db OWNER smart_health_user;
   GRANT ALL PRIVILEGES ON DATABASE smart_health_db TO smart_health_user;
   \q
   ```

4. **Update .env file:**
   ```bash
   DATABASE_URL=postgresql://smart_health_user:smart_health_password@localhost:5432/smart_health_db
   ```

## Option 2: SQLite3 (Simpler for Development)

### Quick Setup
```bash
# Run the SQLite setup script
python setup_sqlite.py
```

### Manual Setup
1. **SQLite3 is usually pre-installed on most systems**

2. **Create database:**
   ```bash
   python setup_sqlite.py
   ```

3. **Update .env file:**
   ```bash
   DATABASE_URL=sqlite:///smart_health.db
   ```

## Next Steps

After setting up either database:

1. **Initialize the database:**
   ```bash
   python init_db.py
   ```

2. **Start the backend:**
   ```bash
   uvicorn app.main:app --reload
   ```

3. **Test the API:**
   ```bash
   curl http://localhost:8000/api/v1/health
   ```

## Database Comparison

| Feature | PostgreSQL | SQLite3 |
|---------|------------|---------|
| **Complexity** | Medium | Simple |
| **Performance** | High | Good |
| **Concurrent Users** | Many | Few |
| **Production Ready** | Yes | Limited |
| **Setup Time** | 5-10 minutes | 1-2 minutes |
| **Dependencies** | External service | File-based |

## Recommendation

- **Development/Testing**: Use SQLite3 for simplicity
- **Production**: Use PostgreSQL for reliability and performance
- **Learning**: Start with SQLite3, migrate to PostgreSQL later

## Troubleshooting

### PostgreSQL Issues
- **Connection refused**: Make sure PostgreSQL service is running
- **Permission denied**: Check user permissions and pg_hba.conf
- **Database not found**: Verify database name and user privileges

### SQLite Issues
- **File not found**: Check file permissions and path
- **Locked database**: Close other connections to the database
- **Corrupted database**: Delete the .db file and recreate

### General Issues
- **Import errors**: Make sure all dependencies are installed
- **Migration errors**: Check database URL format
- **Authentication errors**: Verify credentials in .env file 