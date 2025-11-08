import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Report Service API',
      version: '1.0.0',
      description: 'API documentation for the Report Service of the Mini Attendance System',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3003',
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
        AttendanceSummary: {
          type: 'object',
          properties: {
            employeeId: {
              type: 'integer',
              description: 'Employee ID',
              example: 1,
            },
            employeeName: {
              type: 'string',
              description: 'Employee full name',
              example: 'John Doe',
            },
            date: {
              type: 'string',
              format: 'date',
              description: 'Date of attendance',
              example: '2025-11-08',
            },
            checkIn: {
              type: 'string',
              format: 'time',
              nullable: true,
              description: 'Check-in time',
              example: '09:00:00',
            },
            checkOut: {
              type: 'string',
              format: 'time',
              nullable: true,
              description: 'Check-out time',
              example: '17:00:00',
            },
            status: {
              type: 'string',
              enum: ['present', 'late', 'early-leave', 'absent'],
              description: 'Attendance status',
              example: 'present',
            },
            workHours: {
              type: 'number',
              format: 'float',
              description: 'Total work hours',
              example: 8.0,
            },
          },
        },
        ReportResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/AttendanceSummary',
              },
            },
            pagination: {
              type: 'object',
              properties: {
                total: {
                  type: 'integer',
                  description: 'Total number of records',
                  example: 100,
                },
                page: {
                  type: 'integer',
                  description: 'Current page number',
                  example: 1,
                },
                limit: {
                  type: 'integer',
                  description: 'Number of records per page',
                  example: 10,
                },
                totalPages: {
                  type: 'integer',
                  description: 'Total number of pages',
                  example: 10,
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
              example: 'report-service',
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
                  example: 'VALIDATION_ERROR',
                },
                message: {
                  type: 'string',
                  example: 'Invalid query parameters',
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
              example: '/api/reports/attendance',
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
