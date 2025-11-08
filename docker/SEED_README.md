# Database Seed Scripts

This directory contains scripts to populate the Mini Attendance System database with test data for development and testing purposes.

## Available Seed Scripts

### 1. SQL Seed Script (`seed.sql`)

A pure SQL script that can be run directly against the MySQL database.

**Features:**

- Creates 6 test users (admin, manager, and 4 employees)
- Generates attendance records for the past 7 days
- Pre-populates attendance summaries with various statuses
- Includes verification queries to display seeded data

**Usage:**

```bash
# Using MySQL CLI
mysql -h localhost -u root -p attendance_db < docker/seed.sql

# Using Docker Compose
docker-compose exec mysql mysql -u root -p attendance_db < /docker-entrypoint-initdb.d/seed.sql

# Or copy the file into the running container
docker cp docker/seed.sql <container_id>:/tmp/seed.sql
docker-compose exec mysql mysql -u root -p attendance_db < /tmp/seed.sql
```

**Note:** The SQL script uses placeholder bcrypt hashes. For production-like testing, use the Node.js seed script instead.

---

### 2. Node.js Seed Script (`seed.js`)

A Node.js script that generates proper bcrypt password hashes and provides more flexibility.

**Features:**

- Generates real bcrypt password hashes (salt rounds: 10)
- Creates realistic attendance patterns for different employee types
- Automatically calculates work hours and attendance status
- Provides detailed console output with progress indicators
- Configurable via environment variables

**Prerequisites:**

```bash
cd docker
npm install
```

**Usage:**

```bash
# Default configuration (localhost)
node docker/seed.js

# With custom database configuration
DB_HOST=localhost \
DB_PORT=3306 \
DB_USER=root \
DB_PASSWORD=rootpassword \
DB_NAME=attendance_db \
node docker/seed.js

# Using npm script
cd docker
npm run seed
```

**Environment Variables:**

| Variable      | Description       | Default         |
| ------------- | ----------------- | --------------- |
| `DB_HOST`     | Database host     | `localhost`     |
| `DB_PORT`     | Database port     | `3306`          |
| `DB_USER`     | Database user     | `root`          |
| `DB_PASSWORD` | Database password | `rootpassword`  |
| `DB_NAME`     | Database name     | `attendance_db` |

---

## Test Data Overview

### Users Created

| Email                         | Name           | Role     | Password    |
| ----------------------------- | -------------- | -------- | ----------- |
| admin@attendance.com          | Admin User     | admin    | password123 |
| manager@attendance.com        | Manager User   | manager  | password123 |
| john.doe@attendance.com       | John Doe       | employee | password123 |
| jane.smith@attendance.com     | Jane Smith     | employee | password123 |
| bob.johnson@attendance.com    | Bob Johnson    | employee | password123 |
| alice.williams@attendance.com | Alice Williams | employee | password123 |

### Attendance Patterns

**John Doe (Regular Employee):**

- Consistent attendance for the past 5 days
- Regular check-in times (around 9:00 AM)
- Full work days (8-9 hours)
- Status: Mostly "present"

**Jane Smith (Late Arrivals):**

- Some late check-ins (after 9:15 AM)
- One absent day (4 days ago)
- One early leave day
- Status: Mix of "late", "present", "early-leave", and "absent"

**Bob Johnson (Early Leaves):**

- Regular check-in times
- Frequent early departures (before 5:00 PM)
- Shorter work days (5-8 hours)
- Status: Mostly "early-leave"

**Alice Williams (Mixed Attendance):**

- One absent day (6 days ago)
- One late arrival (10:30 AM)
- Otherwise regular attendance
- Status: Mix of "present", "late", and "absent"

### Data Statistics

- **Total Users:** 6 (1 admin, 1 manager, 4 employees)
- **Attendance Records:** ~40 records (check-in/check-out pairs)
- **Attendance Summaries:** ~18 daily summaries
- **Date Range:** Past 7 days from current date

---

## Running Seed Scripts with Docker Compose

### Option 1: Seed During Initial Setup

Add the seed script to the MySQL initialization:

```yaml
# In docker-compose.yml
mysql:
  volumes:
    - ./docker/init.sql:/docker-entrypoint-initdb.d/01-init.sql
    - ./docker/seed.sql:/docker-entrypoint-initdb.d/02-seed.sql
```

Then start the services:

```bash
docker-compose up -d
```

### Option 2: Seed After Services Are Running

**Using the Node.js script:**

```bash
# Install dependencies
cd docker
npm install

# Run seed script (services must be running)
DB_HOST=localhost \
DB_PORT=3306 \
DB_USER=attendance_user \
DB_PASSWORD=securepassword \
node seed.js
```

**Using the SQL script:**

```bash
# Copy seed file to container
docker cp docker/seed.sql $(docker-compose ps -q mysql):/tmp/seed.sql

# Execute seed script
docker-compose exec mysql mysql -u attendance_user -p attendance_db < /tmp/seed.sql
```

### Option 3: Create a Seed Service

Add a seed service to `docker-compose.yml`:

```yaml
seed:
  build:
    context: ./docker
    dockerfile: Dockerfile.seed
  environment:
    DB_HOST: mysql
    DB_PORT: 3306
    DB_NAME: attendance_db
    DB_USER: ${DB_USER}
    DB_PASSWORD: ${DB_PASSWORD}
  depends_on:
    mysql:
      condition: service_healthy
  command: node seed.js
```

Then run:

```bash
docker-compose run --rm seed
```

---

## Verifying Seeded Data

### Using MySQL CLI

```bash
# Connect to database
docker-compose exec mysql mysql -u attendance_user -p attendance_db

# Check users
SELECT id, email, name, role FROM users;

# Check recent attendance records
SELECT ar.id, u.name, ar.type, ar.timestamp
FROM attendance_records ar
JOIN users u ON ar.employee_id = u.id
ORDER BY ar.timestamp DESC
LIMIT 10;

# Check attendance summaries
SELECT s.id, u.name, s.date, s.check_in_time, s.check_out_time, s.status, s.work_hours
FROM attendance_summaries s
JOIN users u ON s.employee_id = u.id
ORDER BY s.date DESC, u.name;
```

### Using the API

```bash
# Login as a test user
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@attendance.com","password":"password123"}'

# Get attendance reports (use token from login response)
curl -X GET "http://localhost:3003/api/reports/attendance?startDate=2025-11-01&endDate=2025-11-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Resetting the Database

To clear all data and re-seed:

```bash
# Using Node.js script (automatically clears before seeding)
node docker/seed.js

# Using SQL (manual clear)
docker-compose exec mysql mysql -u attendance_user -p attendance_db -e "
DELETE FROM attendance_summaries;
DELETE FROM attendance_records;
DELETE FROM users;
"

# Then run seed script again
```

---

## Troubleshooting

### Connection Refused

**Problem:** Cannot connect to database

**Solution:**

- Ensure MySQL service is running: `docker-compose ps`
- Check if MySQL is healthy: `docker-compose logs mysql`
- Verify database credentials in `.env` file
- Wait for MySQL to fully initialize (can take 30-60 seconds)

### Duplicate Entry Errors

**Problem:** Error about duplicate email or unique constraint violation

**Solution:**

- The seed scripts clear existing data before inserting
- If running multiple times, ensure previous data is cleared
- Check for manual data insertions that conflict with seed data

### Permission Denied

**Problem:** Access denied for user

**Solution:**

- Verify database credentials match those in `.env`
- Ensure the database user has INSERT, DELETE, and ALTER permissions
- For Docker, use the credentials defined in `docker-compose.yml`

### bcrypt Installation Issues

**Problem:** Cannot install bcrypt package

**Solution:**

```bash
# Install build tools (Ubuntu/Debian)
sudo apt-get install build-essential python3

# Install build tools (macOS)
xcode-select --install

# Use bcrypt alternative
npm install bcryptjs
# Then update seed.js to use 'bcryptjs' instead of 'bcrypt'
```

---

## Customizing Seed Data

### Adding More Users

Edit `seed.js` and add to the `users` array:

```javascript
const users = [
  // ... existing users
  { email: "new.user@attendance.com", name: "New User", role: "employee" },
];
```

### Changing Date Range

Modify the `daysAgo` parameter in attendance record generation:

```javascript
// Generate records for past 30 days instead of 7
attendanceRecords.push(
  ...generateAttendanceRecords(userIds[2], 30, 9, 0, 18, 0)
);
```

### Adjusting Password

Change the `DEFAULT_PASSWORD` constant in `seed.js`:

```javascript
const DEFAULT_PASSWORD = "your-custom-password";
```

---

## Integration with CI/CD

### GitHub Actions Example

```yaml
- name: Seed Database
  run: |
    cd docker
    npm install
    DB_HOST=localhost \
    DB_USER=root \
    DB_PASSWORD=test \
    node seed.js
```

### Docker Compose Test Environment

```yaml
# docker-compose.test.yml
version: "3.8"
services:
  mysql-test:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: test
      MYSQL_DATABASE: attendance_db_test
    volumes:
      - ./docker/init.sql:/docker-entrypoint-initdb.d/01-init.sql
      - ./docker/seed.sql:/docker-entrypoint-initdb.d/02-seed.sql
```

---

## Best Practices

1. **Development:** Use the Node.js seed script for realistic test data with proper password hashes
2. **CI/CD:** Use the SQL seed script for faster execution in automated tests
3. **Production:** Never run seed scripts in production environments
4. **Credentials:** Always use strong passwords in production, not the default "password123"
5. **Data Privacy:** Seed data should not contain real user information
6. **Version Control:** Keep seed scripts in version control for team consistency

---

## Related Documentation

- [Database Schema](../docker/init.sql) - Initial database structure
- [API Documentation](../services/API_DOCUMENTATION.md) - API endpoints for testing
- [Docker Compose Setup](../docker-compose.yml) - Service configuration
- [Main README](../README.md) - Project overview and setup instructions
