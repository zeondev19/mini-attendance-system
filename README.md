# Mini Attendance System

A distributed fullstack application for employee attendance tracking with event-driven architecture, built with Node.js, TypeScript, React, MySQL, and Redis.

## Features

- 🔐 **JWT Authentication** - Secure token-based authentication
- ⏰ **Check-in/Check-out** - Employee attendance tracking
- 📊 **Reports & Analytics** - Attendance summaries with filtering
- 📥 **Export Functionality** - Download reports in CSV/JSON format
- 🚀 **Event-Driven Architecture** - Asynchronous report generation
- 🐳 **Containerized Deployment** - Docker Compose setup
- 📝 **API Documentation** - Swagger/OpenAPI documentation

## Architecture

The system consists of three microservices:

- **Authentication Service** (Port 3001) - User authentication and JWT token management
- **Attendance Service** (Port 3002) - Check-in/check-out recording and event emission
- **Report Service** (Port 3003) - Event consumption and report generation
- **Frontend** (Port 80) - React SPA for user interface

### Technology Stack

- **Backend**: Node.js, TypeScript, Express.js
- **Frontend**: React, TypeScript, Vite
- **Database**: MySQL 8.0
- **Cache/Queue**: Redis 7.0
- **Container**: Docker & Docker Compose

## Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- npm or yarn

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd mini-attendance-system
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
DB_HOST=mysql
DB_PORT=3306
DB_NAME=attendance_db
DB_USER=attendance_user
DB_PASSWORD=securepassword123
DB_ROOT_PASSWORD=rootpassword123

# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production-min-32-chars
JWT_EXPIRES_IN=24h

# Service Ports
AUTH_SERVICE_PORT=3001
ATTENDANCE_SERVICE_PORT=3002
REPORT_SERVICE_PORT=3003

# Environment
NODE_ENV=development

# Logging
LOG_LEVEL=info
```

**Important**: Change `JWT_SECRET` and database passwords before deploying to production!

### 3. Start Services

```bash
docker-compose up -d
```

This will start:

- MySQL database (Port 3306)
- Redis cache/queue (Port 6379)
- Authentication Service (Port 3001)
- Attendance Service (Port 3002)
- Report Service (Port 3003)
- Frontend (Port 80)

### 4. Seed the Database

Populate the database with test data:

**Option 1: Using the wrapper script (recommended)**

```bash
# Linux/Mac
chmod +x docker/seed.sh
./docker/seed.sh

# Windows
docker\seed.bat
```

**Option 2: Using Node.js directly**

```bash
cd docker
npm install
node seed.js
```

**Option 3: Using Docker**

```bash
./docker/seed.sh docker
# or
docker\seed.bat docker
```

See [docker/SEED_README.md](docker/SEED_README.md) for detailed seeding documentation.

### 5. Access the Application

- **Frontend**: http://localhost
- **Auth API**: http://localhost:3001/api/auth
- **Attendance API**: http://localhost:3002/api/attendance
- **Report API**: http://localhost:3003/api/reports

### 6. Login with Test Credentials

```
Email: john.doe@attendance.com
Password: password123
```

Other test users:

- `admin@attendance.com` (admin role)
- `manager@attendance.com` (manager role)
- `jane.smith@attendance.com` (employee)
- `bob.johnson@attendance.com` (employee)
- `alice.williams@attendance.com` (employee)

## API Documentation

Each service provides Swagger documentation:

- **Auth Service**: http://localhost:3001/api-docs
- **Attendance Service**: http://localhost:3002/api-docs
- **Report Service**: http://localhost:3003/api-docs

See [services/API_DOCUMENTATION.md](services/API_DOCUMENTATION.md) for complete API reference.

## Development

### Running Services Locally

Each service can be run independently for development:

```bash
# Authentication Service
cd services/auth
npm install
npm run dev

# Attendance Service
cd services/attendance
npm install
npm run dev

# Report Service
cd services/report
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

### Project Structure

```
.
├── docker/                 # Docker configuration and seed scripts
│   ├── init.sql           # Database schema
│   ├── seed.sql           # SQL seed script
│   ├── seed.js            # Node.js seed script
│   └── SEED_README.md     # Seed documentation
├── services/
│   ├── auth/              # Authentication Service
│   ├── attendance/        # Attendance Service
│   ├── report/            # Report Service
│   └── shared/            # Shared types and utilities
├── frontend/              # React frontend application
├── docker-compose.yml     # Docker Compose configuration
└── .env                   # Environment variables
```

## Database Schema

### Users Table

- Stores user credentials and roles
- Bcrypt password hashing

### Attendance Records Table

- Stores check-in/check-out events
- Indexed by employee and timestamp

### Attendance Summaries Table

- Pre-computed daily summaries
- Includes work hours and status

See [docker/init.sql](docker/init.sql) for complete schema.

## Testing

### Quick Test (Recommended)

Run comprehensive automated integration tests:

```bash
# Windows
run-tests.bat

# Linux/Mac
chmod +x run-tests.sh
./run-tests.sh
```

This will automatically:

- ✅ Check Docker is running
- ✅ Start services if needed
- ✅ Wait for services to be healthy
- ✅ Seed database with test data
- ✅ Run 30+ integration tests
- ✅ Display detailed results

### Test Coverage

The automated test suite verifies all requirements:

**Authentication (Req: 1.1, 1.2)**

- ✅ Login with valid credentials (employee, manager, admin)
- ✅ Login with invalid credentials (should fail)
- ✅ Protected endpoints require authentication

**Attendance (Req: 2.1, 2.2, 2.3)**

- ✅ Employee check-in
- ✅ Employee check-out
- ✅ Get current status
- ✅ Get attendance history
- ✅ Business rule validation (no duplicate check-in/out)

**Reports (Req: 4.1, 4.2, 4.3)**

- ✅ Generate attendance summary reports
- ✅ Get employee-specific reports
- ✅ Get daily summary reports
- ✅ Date range filtering

**Export (Req: 5.1)**

- ✅ Export reports to CSV
- ✅ Export reports to JSON

**Event Queue (Req: 6.1)**

- ✅ Attendance events processed asynchronously
- ✅ Summary reports auto-updated

**Error Handling (Req: 3.1)**

- ✅ Invalid input returns 400
- ✅ Unauthorized returns 401
- ✅ Not found returns 404

**Health Checks (Req: 9.1)**

- ✅ All services respond to health checks

**Logging (Req: 7.2)**

- ✅ Structured JSON logs

### Manual Testing

For detailed manual testing procedures, see [TESTING_GUIDE.md](TESTING_GUIDE.md).

**Quick manual test with curl:**

```bash
# 1. Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@attendance.com","password":"password123"}'

# 2. Check-in (use token from login)
curl -X POST http://localhost:3002/api/attendance/check-in \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Get reports
curl "http://localhost:3003/api/reports/summary?startDate=2024-11-01&endDate=2024-11-08" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Test with Swagger UI:**

Open in browser:

- Auth Service: http://localhost:3001/api-docs
- Attendance Service: http://localhost:3002/api-docs
- Report Service: http://localhost:3003/api-docs

### Test Data

The seed scripts create realistic test data:

- 6 users (1 admin, 1 manager, 4 employees)
- ~40 attendance records (past 7 days)
- ~18 attendance summaries with various statuses

All test users use password: `password123`

### Expected Results

After running automated tests, you should see:

```
╔════════════════════════════════════════════════════════╗
║                    Test Summary                        ║
╚════════════════════════════════════════════════════════╝

Total Tests: 30+
Passed: 30+
Failed: 0

Success Rate: 100%
```

See [TESTING_GUIDE.md](TESTING_GUIDE.md) for complete testing documentation.

## Monitoring

### Health Checks

Each service exposes a health check endpoint:

```bash
curl http://localhost:3001/api/auth/health
curl http://localhost:3002/api/attendance/health
curl http://localhost:3003/api/reports/health
```

### Logs

View service logs:

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f attendance-service
```

## Troubleshooting

### Services Not Starting

**Problem**: Services fail to start or exit immediately

**Solutions**:

```bash
# Check service status
docker-compose ps

# View logs for all services
docker-compose logs

# View logs for specific service
docker-compose logs auth-service
docker-compose logs attendance-service
docker-compose logs report-service

# Restart services
docker-compose restart

# Rebuild and restart
docker-compose up -d --build
```

**Common causes**:

- Missing or incorrect environment variables in `.env`
- Port conflicts (see below)
- Insufficient Docker resources (increase memory/CPU in Docker settings)

### Database Connection Issues

**Problem**: Services can't connect to MySQL

**Solutions**:

```bash
# Check MySQL health
docker-compose exec mysql mysqladmin ping -h localhost -u root -p

# Connect to MySQL directly
docker-compose exec mysql mysql -u attendance_user -p attendance_db

# Check MySQL logs
docker-compose logs mysql

# Verify database exists
docker-compose exec mysql mysql -u root -p -e "SHOW DATABASES;"
```

**Common causes**:

- MySQL container not fully initialized (wait 30-60 seconds after first start)
- Incorrect credentials in `.env`
- Database not created (check `init.sql` was executed)

### Redis Connection Issues

**Problem**: Services can't connect to Redis

**Solutions**:

```bash
# Check Redis health
docker-compose exec redis redis-cli ping

# Connect to Redis CLI
docker-compose exec redis redis-cli

# Check Redis logs
docker-compose logs redis

# Test Redis commands
docker-compose exec redis redis-cli KEYS "*"
```

**Common causes**:

- Redis container not started
- Incorrect `REDIS_HOST` or `REDIS_PORT` in `.env`

### Port Conflicts

**Problem**: Port already in use error

**Solutions**:

1. **Find process using the port** (example for port 80):

```bash
# Windows
netstat -ano | findstr :80

# Linux/Mac
lsof -i :80
```

2. **Change ports in `.env`**:

```env
AUTH_SERVICE_PORT=3001
ATTENDANCE_SERVICE_PORT=3002
REPORT_SERVICE_PORT=3003
DB_PORT=3306
REDIS_PORT=6379
```

3. **Or modify `docker-compose.yml`** to use different host ports:

```yaml
services:
  frontend:
    ports:
      - "8080:80" # Change from 80 to 8080
```

### Frontend Not Loading

**Problem**: Frontend shows blank page or connection errors

**Solutions**:

```bash
# Check frontend logs
docker-compose logs frontend

# Verify backend services are running
curl http://localhost:3001/api/auth/health
curl http://localhost:3002/api/attendance/health
curl http://localhost:3003/api/reports/health

# Check Nginx configuration
docker-compose exec frontend cat /etc/nginx/conf.d/default.conf

# Rebuild frontend
docker-compose up -d --build frontend
```

**Common causes**:

- Backend services not running
- Incorrect API URLs in frontend build
- Browser cache (try hard refresh: Ctrl+Shift+R)

### Authentication Errors

**Problem**: Login fails or "Invalid token" errors

**Solutions**:

1. **Verify JWT_SECRET matches across all services**:

   - Check `.env` file
   - Restart all services after changing JWT_SECRET

2. **Check user exists in database**:

```bash
docker-compose exec mysql mysql -u attendance_user -p attendance_db -e "SELECT * FROM users;"
```

3. **Verify password**:

   - Default test user: `john.doe@attendance.com` / `password123`
   - Run seed script if users don't exist

4. **Check auth service logs**:

```bash
docker-compose logs auth-service | grep -i error
```

### Event Queue Not Processing

**Problem**: Reports not updating after check-in/check-out

**Solutions**:

```bash
# Check report service worker logs
docker-compose logs report-service | grep -i "event"

# Verify events in Redis queue
docker-compose exec redis redis-cli LLEN attendance:events

# Check for errors in report service
docker-compose logs report-service | grep -i error

# Restart report service
docker-compose restart report-service
```

**Common causes**:

- Report service worker not started
- Redis connection issues
- Database connection issues in report service

### Database Seed Issues

**Problem**: Seed script fails or no test data

**Solutions**:

```bash
# Verify database is accessible
docker-compose exec mysql mysql -u attendance_user -p attendance_db -e "SHOW TABLES;"

# Re-run seed script
cd docker
node seed.js

# Check seed logs
docker-compose logs mysql | grep -i "init.sql"

# Manually run SQL seed
docker-compose exec -i mysql mysql -u attendance_user -p attendance_db < docker/seed.sql
```

### Performance Issues

**Problem**: Slow response times or timeouts

**Solutions**:

1. **Check Docker resources**:

   - Increase memory allocation in Docker Desktop settings
   - Recommended: 4GB+ RAM, 2+ CPUs

2. **Check database indexes**:

```bash
docker-compose exec mysql mysql -u attendance_user -p attendance_db -e "SHOW INDEX FROM attendance_records;"
```

3. **Monitor Redis cache**:

```bash
docker-compose exec redis redis-cli INFO stats
```

4. **Check service health**:

```bash
curl http://localhost:3001/api/auth/health
curl http://localhost:3002/api/attendance/health
curl http://localhost:3003/api/reports/health
```

### Clean Restart

**Problem**: System in inconsistent state

**Solution**: Complete cleanup and restart:

```bash
# Stop all services
docker-compose down

# Remove volumes (WARNING: deletes all data)
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Rebuild and start fresh
docker-compose up -d --build

# Re-seed database
cd docker
node seed.js
```

### Getting Help

If issues persist:

1. Check service health endpoints
2. Review all service logs: `docker-compose logs`
3. Verify environment variables in `.env`
4. Ensure Docker has sufficient resources
5. Check [API Documentation](services/API_DOCUMENTATION.md)
6. Review [Seed Documentation](docker/SEED_README.md)
7. Open an issue with:
   - Error messages from logs
   - Output of `docker-compose ps`
   - Your `.env` configuration (without sensitive values)
   - Steps to reproduce the issue

## Production Deployment

### Security Considerations

1. **Change default passwords** in `.env`
2. **Use strong JWT secret** (minimum 32 characters)
3. **Enable HTTPS** (use reverse proxy like Nginx)
4. **Restrict database access** (firewall rules)
5. **Use environment-specific configs**
6. **Enable rate limiting** on API endpoints
7. **Regular security updates** for dependencies

### Environment Variables for Production

```env
# Database Configuration
DB_HOST=mysql
DB_PORT=3306
DB_NAME=attendance_db
DB_USER=attendance_user
DB_PASSWORD=<strong-password-min-16-chars>
DB_ROOT_PASSWORD=<strong-password-min-16-chars>

# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=<strong-secret-minimum-32-chars-random>
JWT_EXPIRES_IN=24h

# Service Ports
AUTH_SERVICE_PORT=3001
ATTENDANCE_SERVICE_PORT=3002
REPORT_SERVICE_PORT=3003

# Environment
NODE_ENV=production

# Logging
LOG_LEVEL=warn
```

**Production Checklist**:

- ✅ Use strong, randomly generated passwords (16+ characters)
- ✅ Use cryptographically secure JWT secret (32+ characters)
- ✅ Set `NODE_ENV=production`
- ✅ Set `LOG_LEVEL=warn` or `error` to reduce log volume
- ✅ Never commit `.env` file to version control
- ✅ Use secrets management (AWS Secrets Manager, HashiCorp Vault, etc.)
- ✅ Enable HTTPS with valid SSL certificates
- ✅ Configure firewall rules to restrict database access
- ✅ Regular security updates and dependency audits

### Scaling

- **Horizontal Scaling**: Run multiple instances of each service behind a load balancer
- **Database**: Use read replicas for report queries
- **Cache**: Redis cluster for high availability
- **Queue**: Consider RabbitMQ or Kafka for production workloads

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:

- Check [Troubleshooting](#troubleshooting) section
- Review [API Documentation](services/API_DOCUMENTATION.md)
- Check [Seed Documentation](docker/SEED_README.md)
- Open an issue on GitHub

## Acknowledgments

Built with modern web technologies and best practices for distributed systems.
