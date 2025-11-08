# Integration Testing Checklist

Use this checklist to systematically verify all system components during integration testing.

## Pre-Testing Setup

- [ ] Docker and Docker Compose are installed and running
- [ ] Node.js 18+ is installed
- [ ] `.env` file is configured with correct values
- [ ] All previous containers are stopped: `docker compose down -v`
- [ ] Sufficient disk space available (minimum 5GB)
- [ ] Sufficient memory allocated to Docker (minimum 4GB)

## Service Startup

- [ ] Run `docker compose up -d`
- [ ] Wait 60 seconds for services to initialize
- [ ] Check service status: `docker compose ps`
- [ ] All services show status as "healthy" or "running"
- [ ] No services are in "restarting" or "exited" state

## Database Initialization

- [ ] MySQL container is running
- [ ] Database `attendance_db` exists
- [ ] Tables created: `users`, `attendance_records`, `attendance_summaries`
- [ ] Indexes are created on appropriate columns
- [ ] Foreign key constraints are in place

**Verification Commands:**

```bash
docker compose exec mysql mysql -u attendance_user -p attendance_db -e "SHOW TABLES;"
docker compose exec mysql mysql -u attendance_user -p attendance_db -e "DESCRIBE users;"
docker compose exec mysql mysql -u attendance_user -p attendance_db -e "DESCRIBE attendance_records;"
docker compose exec mysql mysql -u attendance_user -p attendance_db -e "DESCRIBE attendance_summaries;"
```

## Redis Initialization

- [ ] Redis container is running
- [ ] Redis responds to PING command
- [ ] Redis is configured with appendonly mode
- [ ] Redis data directory is mounted

**Verification Commands:**

```bash
docker compose exec redis redis-cli ping
docker compose exec redis redis-cli INFO server
```

## Test Data Seeding

- [ ] Seed script runs without errors: `cd docker && node seed.js`
- [ ] 6 users created (1 admin, 1 manager, 4 employees)
- [ ] Passwords are hashed with bcrypt
- [ ] Attendance records created for past 7 days
- [ ] Attendance summaries created

**Verification Commands:**

```bash
docker compose exec mysql mysql -u attendance_user -p attendance_db -e "SELECT COUNT(*) FROM users;"
docker compose exec mysql mysql -u attendance_user -p attendance_db -e "SELECT COUNT(*) FROM attendance_records;"
docker compose exec mysql mysql -u attendance_user -p attendance_db -e "SELECT COUNT(*) FROM attendance_summaries;"
```

## Health Check Te
