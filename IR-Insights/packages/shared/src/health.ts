export type ServiceStatus = 'up' | 'down';

/** Response body for GET /health (liveness). */
export interface HealthStatus {
  status: 'ok';
  uptimeSeconds: number;
  timestamp: string;
  version: string;
}

/** Response body for GET /ready (readiness — dependencies reachable). */
export interface ReadinessStatus {
  status: 'ready' | 'degraded';
  dependencies: {
    mongo: ServiceStatus;
  };
  timestamp: string;
}
