# JWT Authentication Middleware

This middleware provides JWT token verification for protecting API endpoints across all services.

## Usage

### In Attendance Service or Report Service

```typescript
import express from "express";
import {
  authenticateJWT,
  AuthenticatedRequest,
} from "@attendance-system/shared";

const app = express();

// Protected endpoint example
app.post(
  "/api/attendance/check-in",
  authenticateJWT,
  (req: AuthenticatedRequest, res) => {
    // Access authenticated user information
    const userId = req.user?.userId;
    const email = req.user?.email;
    const role = req.user?.role;

    // Your endpoint logic here
    res.json({ message: "Check-in successful", userId });
  }
);
```

### In Auth Service (local middleware)

```typescript
import { authenticateJWT, AuthenticatedRequest } from "../middleware";

// Use the local middleware
app.get(
  "/api/auth/profile",
  authenticateJWT,
  (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  }
);
```

## Request Format

The middleware expects the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Error Responses

The middleware returns 401 Unauthorized for the following cases:

### Missing Token

```json
{
  "error": {
    "code": "MISSING_TOKEN",
    "message": "Authorization header is required"
  },
  "timestamp": "2025-11-08T10:30:00.000Z",
  "path": "/api/attendance/check-in"
}
```

### Invalid Token Format

```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Authorization header must be in format: Bearer <token>"
  },
  "timestamp": "2025-11-08T10:30:00.000Z",
  "path": "/api/attendance/check-in"
}
```

### Expired Token

```json
{
  "error": {
    "code": "EXPIRED_TOKEN",
    "message": "Token has expired. Please login again."
  },
  "timestamp": "2025-11-08T10:30:00.000Z",
  "path": "/api/attendance/check-in"
}
```

### Invalid Token

```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Invalid token. Please login again."
  },
  "timestamp": "2025-11-08T10:30:00.000Z",
  "path": "/api/attendance/check-in"
}
```

## User Information

After successful authentication, the middleware attaches user information to the request object:

```typescript
req.user = {
  userId: number;      // User's database ID
  email: string;       // User's email address
  role: 'employee' | 'manager' | 'admin';  // User's role
}
```

## Environment Variables

The middleware requires the following environment variable:

- `JWT_SECRET`: Secret key used to verify JWT tokens (must match the secret used in Auth Service)

## Requirements Satisfied

- **Requirement 1.2**: JWT verification middleware implemented
- **Requirement 1.3**: Handles expired and invalid tokens with 401 response
