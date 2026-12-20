import type {
  ExoplanetApiResponse,
  ExoplanetFilters,
  ExoplanetRecord,
  ExoplanetSummaryStats,
} from '../types/exoplanet';
import { fetchJsonWithTimeout } from './apiService';
import { SAMPLE_DEMO_EXOPLANETS } from '../../server/data/sampleExoplanets';

const NASA_ARCHIVE_HOME = 'https://exoplanetarchive.ipac.caltech.edu/';

export async function getExoplanets(options?: {
  limit?: number;
  forceRefresh?: boolean;
}): Promise<ExoplanetApiResponse> {
  const params = new URLSearchParams();
  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.forceRefresh) params.set('refresh', '1');
  const query = params.toString();
  return fetchJsonWithTimeout<ExoplanetApiResponse>(
    `/api/exoplanets${query ? `?${query}` : ''}`,
    16_000
  );
}

export async function getSampleExoplanets(): Promise<ExoplanetApiResponse> {
  try {
    return await fetchJsonWithTimeout<ExoplanetApiResponse>('/api/exoplanets/sample', 6_000);
  } catch {
    // Fallback khusus untuk tombol demonstrasi eksplisit ketika dihosting secara statis tanpa backend
    return {
      records: SAMPLE_DEMO_EXOPLANETS,
      source: 'sample_demo',
      sourceLabel: 'Dataset Sampel Demonstrasi (Lokal / Tanpa Backend)',
      sourceUrl: NASA_ARCHIVE_HOME,
      fetchedAt: new Date().toISOString(),
      cached: false,
      cacheTtlSeconds: 0,
      count: SAMPLE_DEMO_EXOPLANETS.length,
      note: 'Dataset sampel kurasi ini disediakan khusus untuk demonstrasi antarmuka ketika endpoint API tidak tersedia. Data ini tidak dicampur dengan rekaman API langsung.',
    };
  }
}

export function computeExoplanetStats(records: ExoplanetRecord[]): ExoplanetSummaryStats {
  const methodsSet = new Set<string>();
  let latestDiscoveryYear: number | null = null;
  let validRadiusCount = 0;
  let validMassCount = 0;
  let validTemperatureCount = 0;

  for (const r of records) {
    if (r.discoverymethod) methodsSet.add(r.discoverymethod);
    if (r.disc_year !== null && (latestDiscoveryYear === null || r.disc_year > latestDiscoveryYear)) {
      latestDiscoveryYear = r.disc_year;
    }
    if (r.pl_rade !== null) validRadiusCount++;
    if (r.pl_bmasse !== null) validMassCount++;
    if (r.pl_eqt !== null) validTemperatureCount++;
  }

  const discoveryMethods = Array.from(methodsSet).sort((a, b) => a.localeCompare(b));

  return {
    totalRecords: records.length,
    latestDiscoveryYear,
    discoveryMethodsCount: discoveryMethods.length,
    discoveryMethods,
    validRadiusCount,
    validMassCount,
    validTemperatureCount,
  };
}

export function filterExoplanets(
  records: ExoplanetRecord[],
  filters: ExoplanetFilters
): ExoplanetRecord[] {
  const q = filters.search.trim().toLowerCase();
  const yearMin = filters.yearMin ? Number(filters.yearMin) : null;
  const yearMax = filters.yearMax ? Number(filters.yearMax) : null;
  const periodMax = filters.periodMax ? Number(filters.periodMax) : null;

  return records.filter((item) => {
    if (q) {
      const matchName = item.pl_name.toLowerCase().includes(q);
      const matchHost = item.hostname.toLowerCase().includes(q);
      if (!matchName && !matchHost) return false;
    }

    if (filters.method !== 'all' && item.discoverymethod !== filters.method) {
      return false;
    }

    if (yearMin !== null && Number.isFinite(yearMin)) {
      if (item.disc_year === null || item.disc_year < yearMin) return false;
    }

    if (yearMax !== null && Number.isFinite(yearMax)) {
      if (item.disc_year === null || item.disc_year > yearMax) return false;
    }

    if (filters.radiusCategory !== 'all') {
      const r = item.pl_rade;
      if (r === null) return false;
      if (filters.radiusCategory === 'terrestrial' && r > 1.25) return false;
      if (filters.radiusCategory === 'super_earth' && (r <= 1.25 || r > 2.5)) return false;
      if (filters.radiusCategory === 'neptune' && (r <= 2.5 || r > 6.0)) return false;
      if (filters.radiusCategory === 'jupiter' && r <= 6.0) return false;
    }

    if (periodMax !== null && Number.isFinite(periodMax) && periodMax > 0) {
      if (item.pl_orbper === null || item.pl_orbper > periodMax) return false;
    }

    if (filters.tempCategory !== 'all') {
      const t = item.pl_eqt;
      if (t === null) return false;
      if (filters.tempCategory === 'cold' && t >= 200) return false;
      if (filters.tempCategory === 'temperate' && (t < 200 || t > 350)) return false;
      if (filters.tempCategory === 'hot' && t <= 350) return false;
    }

    return true;
  });
}
