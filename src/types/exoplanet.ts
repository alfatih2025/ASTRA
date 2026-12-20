export type ExoplanetDataSource = 'nasa_tap_live' | 'sample_demo';

export interface ExoplanetRecord {
  pl_name: string;
  hostname: string;
  pl_rade: number | null;
  pl_bmasse: number | null;
  pl_orbper: number | null;
  sy_dist: number | null;
  pl_eqt: number | null;
  discoverymethod: string | null;
  disc_year: number | null;
}

export interface ExoplanetApiResponse {
  records: ExoplanetRecord[];
  source: ExoplanetDataSource;
  sourceLabel: string;
  sourceUrl: string;
  fetchedAt: string;
  cached: boolean;
  cacheTtlSeconds: number;
  count: number;
  note?: string;
}

export interface ExoplanetApiError {
  error: string;
  detail: string;
  sourceUrl: string;
  timestamp: string;
  sampleAvailable: boolean;
}

export interface ExoplanetSummaryStats {
  totalRecords: number;
  latestDiscoveryYear: number | null;
  discoveryMethodsCount: number;
  discoveryMethods: string[];
  validRadiusCount: number;
  validMassCount: number;
  validTemperatureCount: number;
}

export interface ExoplanetFilters {
  search: string;
  method: string;
  yearMin: string;
  yearMax: string;
  radiusCategory: 'all' | 'terrestrial' | 'super_earth' | 'neptune' | 'jupiter';
  periodMax: string;
  tempCategory: 'all' | 'cold' | 'temperate' | 'hot';
}
