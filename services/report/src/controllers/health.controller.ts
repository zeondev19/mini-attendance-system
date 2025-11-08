import { Request, Response } from 'express';
import { pool } from '../config/database';
import redis from '../config/redis';
import { logger } from '../utils/logger';

/**
 * Health check endpoint
 * GET /api/reports/health
 * Checks database and Redis connections
 */
export async function healthCheck(_req: Request, res: Response): Promise<void> {
  try {
    const health: {
      status: string;
      service: string;
      timestamp: string;
      dependencies: {
        database: string;
        redis: string;
      };
    } = {
      status: 'healthy',
      service: 'report-service',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: 'unknown',
        redis: 'unknown',
      },
    };

    // Check database connection
    try {
      await pool.query('SELECT 1');
      health.dependencies.database = 'connected';
    } catch (error) {
      health.dependencies.database = 'disconnected';
      health.status = 'unhealthy';
      logger.error('Database health check failed', {
        error: (error as Error).message,
      });
    }

    // Check Redis connection
    try {
      await redis.ping();
      health.dependencies.redis = 'connected';
    } catch (error) {
      health.dependencies.redis = 'disconnected';
      health.status = 'unhealthy';
      logger.error('Redis health check failed', {
        error: (error as Error).message,
      });
    }

    const statusCode = health.status === 'healthy' ? 200 : 503;
    
    logger.info('Health check performed', {
      status: health.status,
      database: health.dependencies.database,
      redis: health.dependencies.redis,
    });

    res.status(statusCode).json(health);
  } catch (error) {
    logger.error('Health check failed', {
      error: (error as Error).message,
      stack: (error as Error).stack,
    });

    res.status(503).json({
      status: 'unhealthy',
      service: 'report-service',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
    });
  }
}
