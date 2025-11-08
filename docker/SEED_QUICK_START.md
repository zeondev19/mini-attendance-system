# Database Seed - Quick Start Guide

## TL;DR

```bash
# Easiest way (auto-detects best method)
./docker/seed.sh          # Linux/Mac
docker\seed.bat           # Windows

# Or with Docker Compose
./docker/seed.sh docker
```

## What Gets Created

✅ **6 Test Users** (password: `password123`)

- admin@attendance.com (admin)
- manager@attendance.com (manager)
- john.doe@attendance.com (employee)
- jane.smith@attendance.com (employee)
- bob.johnson@attendance.com (employee)
- alice.williams@attendance.com (employee)

✅ **~40 Attendance Records** (past 7 days)

- Check-in and check-out events
- Various attendance patterns

✅ **~18 Attendance Summaries**

- Daily summaries with work hours
- Status: present, late, early-leave, absent

## Quick Commands

### Seed Database

```bash
# Auto-detect method
./docker/seed.sh

# Use Node.js (generates real bcrypt hashes)
./docker/seed.sh node

# Use SQL (faster)
./docker/seed.sh sql

# Use Docker Compose
./docker/seed.sh docker
```

### Verify Data

```bash
# Check users
docker-compose exec mysql mysql -u attendance_user -p attendance_db \
  -e "SELECT id, email, name, role FROM users;"

# Check recent records
docker-compose exec mysql mysql -u attendance_user -p attendance_db \
  -e "SELECT COUNT(*) as total FROM attendance_records;"

# Check summaries
docker-compose exec mysql mysql -u attendance_user -p attendance_db \
  -e "SELECT COUNT(*) as total FROM attendance_summaries;"
```

### Test Login

```bash
# Login with test user
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@attendance.com","password":"password123"}'
```

## Environment Variables

```bash
# Custom database configuration
DB_HOST=localhost \
DB_PORT=3306 \
DB_USER=root \
DB_PASSWORD=rootpassword \
DB_NAME=attendance_db \
./docker/seed.sh node
```

## Troubleshooting

**Problem**: Connection refused  
**Solution**: Ensure services are running: `docker-compose up -d`

**Problem**: Duplicate entry error  
**Solution**: Script automatically clears data before seeding

**Problem**: Permission denied  
**Solution**: Make script executable: `chmod +x docker/seed.sh`

## Full Documentation

See [SEED_README.md](SEED_README.md) for complete documentation.
