import { fetchJsonWithTimeout } from './apiService';
import type { SolarSystemLiveResponse } from '../types/solarSystem';

export function getLiveSolarSystem(forceRefresh = false): Promise<SolarSystemLiveResponse> {
  const qs = forceRefresh ? '?refresh=1' : '';
  return fetchJsonWithTimeout<SolarSystemLiveResponse>(`/api/solar-system/live${qs}`, 18_000);
}
