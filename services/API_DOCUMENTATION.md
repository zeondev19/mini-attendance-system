# API Documentation

This document provides information about accessing the Swagger/OpenAPI documentation for each service in the Mini Attendance System.

## Swagger UI Endpoints

Each service exposes interactive API documentation through Swagger UI at the `/api-docs` endpoint.

### Authentication Service

- **URL**: http://localhost:3001/api-docs
- **Description**: Documentation for user authentication and JWT token management
- **Endpoints**:
  - `POST /api/auth/login` - Authenticate user and get JWT token
  - `POST /api/auth/register` - Register new user
  - `GET /api/auth/health` - Health check

### Attendance Service

- **URL**: http://localhost:3002/api-docs
- **Description**: Documentation for check-in/check-out operations
- **Endpoints**:
  - `POST /api/attendance/check-in` - Record employee check-in (requires JWT)
  - `POST /api/attendance/check-out` - Record employee check-out (requires JWT)
  - `GET /api/attendance/status/:employeeId` - Get attendance status (requires JWT)
  - `GET /api/attendance/health` - Health check

### Report Service

- **URL**: http://localhost:3003/api-docs
- **Description**: Documentation for attendance reports and exports
- **Endpoints**:
  - `GET /api/reports/attendance` - Get attendance report with filters (requires JWT)
  - `GET /api/reports/attendance/export` - Export report as CSV/JSON (requires JWT)
  - `GET /api/reports/health` - Health check

## Using the Swagger UI

### 1. Start the Services

First, ensure all services are running:

```bash
docker-compose up
```

Or start individual services:

```bash
# Auth Service
cd services/auth
npm run dev

# Attendance Service
cd services/attendance
npm run dev

# Report Service
cd services/report
npm run dev
```

### 2. Access Swagger UI

Open your browser and navigate to any of the Swagger UI URLs listed above.

### 3. Authenticate

For endpoints that require authentication (marked with a lock icon 🔒):

1. First, use the `/api/auth/login` endpoint to get a JWT token
2. Click the "Authorize" button at the top of the Swagger UI
3. Enter your JWT token in the format: `Bearer <your-token>`
4. Click "Authorize" to save
5. Now you can test authenticated endpoints

### 4. Try Out Endpoints

- Click on any endpoint to expand it
- Click "Try it out" button
- Fill in the required parameters
- Click "Execute" to send the request
- View the response below

## Example Authentication Flow

1. **Login** (POST /api/auth/login):

   ```json
   {
     "email": "john.doe@example.com",
     "password": "password123"
   }
   ```

   Response:

   ```json
   {
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "user": {
       "id": 1,
       "email": "john.doe@example.com",
       "name": "John Doe",
       "role": "employee"
     }
   }
   ```

2. **Authorize**: Copy the token and use it in the "Authorize" dialog

3. **Check-in** (POST /api/attendance/check-in):

   - No request body needed (employee ID from token)

   Response:

   ```json
   {
     "id": 1,
     "employeeId": 1,
     "type": "check-in",
     "timestamp": "2025-11-08T09:00:00.000Z"
   }
   ```

## OpenAPI Specification

The OpenAPI 3.0 specification for each service is available programmatically:

- Auth Service: http://localhost:3001/api-docs.json
- Attendance Service: http://localhost:3002/api-docs.json
- Report Service: http://localhost:3003/api-docs.json

These JSON files can be imported into tools like Postman, Insomnia, or used for code generation.

## Features

All API documentation includes:

- ✅ Complete endpoint descriptions
- ✅ Request/response schemas
- ✅ Authentication requirements (Bearer token)
- ✅ Example requests and responses
- ✅ Parameter descriptions and validation rules
- ✅ Error response formats
- ✅ Interactive testing interface

## Notes

- All timestamps are in ISO 8601 format (UTC)
- JWT tokens expire after 24 hours
- All authenticated endpoints require the `Authorization: Bearer <token>` header
- Query parameters for reports support filtering by date range, employee, and status
- Export formats supported: CSV and JSON
