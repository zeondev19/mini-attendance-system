import { Request, Response } from 'express';
import pool from '../config/database';
import { logger } from '../utils/logger';

interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  service: string;
  timestamp: string;
  dependencies?: {
    database: 'connected' | 'disconnected';
  };
}

/**
 * Health check endpoint
 * GET /api/auth/health
 */
export async function healthCheck(_req: Request, res: Response): Promise<void> {
  const timestamp = new Date().toISOString();
  let dbStatus: 'connected' | 'disconnected' = 'disconnected';

  try {
    // Check database connection
    await pool.query('SELECT 1');
    dbStatus = 'connected';

    const response: HealthResponse = {
      status: 'healthy',
      service: 'auth-service',
      timestamp,
      dependencies: {
        database: dbStatus,
      },
    };

    logger.debug('Health check passed', { database: dbStatus });
    res.status(200).json(response);
  } catch (error) {
    logger.error('Health check failed', { error });

    const response: HealthResponse = {
      status: 'unhealthy',
      service: 'auth-service',
      timestamp,
      dependencies: {
        database: dbStatus,
      },
    };

    res.status(503).json(response);
  }
}
