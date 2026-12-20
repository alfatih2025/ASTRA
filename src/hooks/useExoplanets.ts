import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ExoplanetApiResponse, ExoplanetSummaryStats } from '../types/exoplanet';
import {
  computeExoplanetStats,
  getExoplanets,
  getSampleExoplanets,
} from '../services/exoplanetService';

export interface UseExoplanetsResult {
  data: ExoplanetApiResponse | null;
  stats: ExoplanetSummaryStats | null;
  isLoading: boolean;
  error: string | null;
  loadLive: (forceRefresh?: boolean) => Promise<void>;
  loadSampleDemo: () => Promise<void>;
}

export function useExoplanets(): UseExoplanetsResult {
  const [data, setData] = useState<ExoplanetApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadLive = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getExoplanets({ limit: 100, forceRefresh });
      setData(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal mengambil data dari NASA Exoplanet Archive.'
      );
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadSampleDemo = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getSampleExoplanets();
      setData(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat dataset sampel demonstrasi.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLive(false);
  }, [loadLive]);

  const stats = useMemo(() => {
    if (!data || data.records.length === 0) return null;
    return computeExoplanetStats(data.records);
  }, [data]);

  return {
    data,
    stats,
    isLoading,
    error,
    loadLive,
    loadSampleDemo,
  };
}
