/**
 * Health check API response types
 */

export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy';
  service: string;
  timestamp: string;
  dependencies?: {
    [key: string]: 'connected' | 'disconnected' | 'unknown';
  };
}
