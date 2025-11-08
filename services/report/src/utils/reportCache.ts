import redis from '../config/redis';
import { logger } from './logger';
import crypto from 'crypto';
import { GetAttendanceReportRequest, GetAttendanceReportResponse } from '../shared/api/report.types';

const CACHE_PREFIX = 'report:attendance:';
const CACHE_TTL = 300; // 5 minutes in seconds

/**
 * Generate a cache key from query parameters
 * Uses MD5 hash of sorted query parameters for consistent keys
 */
export function generateCacheKey(query: GetAttendanceReportRequest): string {
  // Sort keys to ensure consistent hash for same parameters
  const sortedQuery = Object.keys(query)
    .sort()
    .reduce((acc, key) => {
      const value = query[key as keyof GetAttendanceReportRequest];
      if (value !== undefined && value !== null) {
        acc[key] = String(value);
      }
      return acc;
    }, {} as Record<string, string>);

  // Create hash from sorted query parameters
  const queryString = JSON.stringify(sortedQuery);
  const hash = crypto.createHash('md5').update(queryString).digest('hex');

  return `${CACHE_PREFIX}${hash}`;
}

/**
 * Get cached report data from Redis
 */
export async function getCachedReport(
  query: GetAttendanceReportRequest
): Promise<GetAttendanceReportResponse | null> {
  try {
    const cacheKey = generateCacheKey(query);
    const cachedData = await redis.get(cacheKey);

    if (!cachedData) {
      logger.debug('Cache miss for report', { cacheKey, query });
      return null;
    }

    logger.info('Cache hit for report', { cacheKey, query });
    return JSON.parse(cachedData) as GetAttendanceReportResponse;
  } catch (error) {
    logger.error('Failed to get cached report', {
      error: (error as Error).message,
      query,
    });
    // Return null on error to fall back to database query
    return null;
  }
}

/**
 * Store report data in Redis cache
 */
export async function setCachedReport(
  query: GetAttendanceReportRequest,
  data: GetAttendanceReportResponse
): Promise<void> {
  try {
    const cacheKey = generateCacheKey(query);
    const serializedData = JSON.stringify(data);

    await redis.setex(cacheKey, CACHE_TTL, serializedData);

    logger.info('Report cached successfully', {
      cacheKey,
      query,
      ttl: CACHE_TTL,
      dataSize: serializedData.length,
    });
  } catch (error) {
    logger.error('Failed to cache report', {
      error: (error as Error).message,
      query,
    });
    // Don't throw error - caching failure shouldn't break the request
  }
}

/**
 * Invalidate all report caches
 * Called when new events are processed to ensure fresh data
 */
export async function invalidateReportCache(): Promise<void> {
  try {
    // Find all keys matching the cache prefix
    const keys = await redis.keys(`${CACHE_PREFIX}*`);

    if (keys.length === 0) {
      logger.debug('No report cache keys to invalidate');
      return;
    }

    // Delete all matching keys
    await redis.del(...keys);

    logger.info('Report cache invalidated', {
      keysDeleted: keys.length,
    });
  } catch (error) {
    logger.error('Failed to invalidate report cache', {
      error: (error as Error).message,
    });
    // Don't throw error - cache invalidation failure shouldn't break event processing
  }
}
