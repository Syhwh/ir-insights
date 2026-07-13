import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { HealthStatus } from '@ir-insights/shared';

// Health probes live at the API root (/health), not under /api, so this hits
// the origin directly. In dev the Vite proxy only forwards /api, so point at
// VITE_API_URL when set; otherwise same-origin.
const healthUrl = `${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/health`;

/**
 * Example query wiring TanStack Query + axios + the shared HealthStatus type
 * end to end. Confirms the client can reach the API. Replace with real domain
 * queries as subsystems land.
 */
export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async (): Promise<HealthStatus> => {
      const { data } = await axios.get<HealthStatus>(healthUrl);
      return data;
    },
    refetchInterval: 10_000,
  });
}
