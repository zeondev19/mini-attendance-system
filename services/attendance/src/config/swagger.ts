import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Attendance Service API',
      version: '1.0.0',
      description: 'API documentation for the Attendance Service of the Mini Attendance System',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3002',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from /api/auth/login',
        },
      },
      schemas: {
        AttendanceRecord: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Attendance record ID',
              example: 1,
            },
            employeeId: {
              type: 'integer',
              description: 'Employee ID',
              example: 1,
            },
            type: {
              type: 'string',
              enum: ['check-in', 'check-out'],
              description: 'Type of attendance event',
              example: 'check-in',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Timestamp of the event',
              example: '2025-11-08T09:00:00.000Z',
            },
          },
        },
        AttendanceStatus: {
          type: 'object',
          properties: {
            employeeId: {
              type: 'integer',
              description: 'Employee ID',
              example: 1,
            },
            currentStatus: {
              type: 'string',
              enum: ['checked-in', 'checked-out'],
              description: 'Current attendance status',
              example: 'checked-out',
            },
            lastEvent: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  enum: ['check-in', 'check-out'],
                  example: 'check-out',
                },
                timestamp: {
                  type: 'string',
                  format: 'date-time',
                  example: '2025-11-08T17:00:00.000Z',
                },
              },
            },
          },
        },
        HealthResponse: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: ['healthy', 'unhealthy'],
              example: 'healthy',
            },
            service: {
              type: 'string',
              example: 'attendance-service',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2025-11-08T10:30:00.000Z',
            },
            dependencies: {
              type: 'object',
              properties: {
                database: {
                  type: 'string',
                  enum: ['connected', 'disconnected'],
                  example: 'connected',
                },
                redis: {
                  type: 'string',
                  enum: ['connected', 'disconnected'],
                  example: 'connected',
                },
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'DOUBLE_CHECKIN_NOT_ALLOWED',
                },
                message: {
                  type: 'string',
                  example: 'Cannot check-in while already checked-in',
                },
                details: {
                  type: 'object',
                  description: 'Additional error details',
                },
              },
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2025-11-08T10:30:00.000Z',
            },
            path: {
              type: 'string',
              example: '/api/attendance/check-in',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts', './src/app.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
