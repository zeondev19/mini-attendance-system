import { Request, Response } from 'express';
import pool from '../config/database';
import redis from '../config/redis';
import { logger } from '../utils/logger';

/**
 * Health Check Controller
 * Checks the health of the service and its dependencies
 */

interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy';
  service: string;
  timestamp: string;
  dependencies: {
    database: 'connected' | 'disconnected';
    redis: 'connected' | 'disconnected';
  };
}

/**
 * Health check endpoint
 * Verifies database and Redis connections
 * 
 * @param _req - Express request (unused)
 * @param res - Express response
 */
export async function healthCheck(_req: Request, res: Response): Promise<void> {
  const startTime = Date.now();
  let dbStatus: 'connected' | 'disconnected' = 'disconnected';
  let redisStatus: 'connected' | 'disconnected' = 'disconnected';

  try {
    // Check database connection
    try {
      await pool.query('SELECT 1');
      dbStatus = 'connected';
    } catch (error) {
      logger.error('Database health check failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }

    // Check Redis connection
    try {
      await redis.ping();
      redisStatus = 'connected';
    } catch (error) {
      logger.error('Redis health check failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }

    // Determine overall health status
    const isHealthy = dbStatus === 'connected' && redisStatus === 'connected';
    const status = isHealthy ? 'healthy' : 'unhealthy';
    const statusCode = isHealthy ? 200 : 503;

    const response: HealthCheckResponse = {
      status,
      service: 'attendance-service',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: dbStatus,
        redis: redisStatus,
      },
    };

    const duration = Date.now() - startTime;
    logger.info('Health check completed', {
      status,
      dbStatus,
      redisStatus,
      duration,
    });

    res.status(statusCode).json(response);
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Health check failed', {
      duration,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    res.status(503).json({
      status: 'unhealthy',
      service: 'attendance-service',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: dbStatus,
        redis: redisStatus,
      },
    });
  }
}
