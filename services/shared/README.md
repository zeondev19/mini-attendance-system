# @attendance-system/shared

Shared TypeScript types and interfaces for the Attendance System microservices.

## Overview

This package contains all shared type definitions used across the Authentication, Attendance, and Report services, as well as the frontend application.

## Contents

### Models

- **User**: User entity with role-based access
- **AttendanceRecord**: Check-in/check-out records
- **AttendanceEvent**: Event queue message format
- **AttendanceSummary**: Report summary data

### API Types

- **auth.types**: Authentication API request/response types
- **attendance.types**: Attendance API request/response types
- **report.types**: Report API request/response types
- **health.types**: Health check response types

### Error Types

- **ErrorTypes**: Custom error classes and error codes
- **HttpStatusCodes**: HTTP status code enums

## Usage

Install in other services:

```bash
npm install @attendance-system/shared
```

Import types:

```typescript
import {
  User,
  AttendanceRecord,
  LoginRequest,
  ErrorCode,
  BusinessRuleError,
} from "@attendance-system/shared";
```

## Building

```bash
npm run build
```

This compiles TypeScript to JavaScript and generates type declarations in the `dist/` directory.
