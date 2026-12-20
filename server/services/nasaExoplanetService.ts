import type { ExoplanetApiResponse, ExoplanetRecord } from '../../src/types/exoplanet.ts';
import { MemoryCache } from '../utils/cache.ts';
import { SAMPLE_DEMO_EXOPLANETS } from '../data/sampleExoplanets.ts';

export const NASA_TAP_ENDPOINT = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync';
export const NASA_ARCHIVE_HOME = 'https://exoplanetarchive.ipac.caltech.edu/';

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 menit
const REQUEST_TIMEOUT_MS = 12_000; // 12 detik

const exoplanetCache = new MemoryCache<ExoplanetRecord[]>(CACHE_TTL_MS);

function toFiniteNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function toStringOrNull(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeRecord(raw: unknown): ExoplanetRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const plName = toStringOrNull(row.pl_name);
  const hostname = toStringOrNull(row.hostname);
  if (!plName || !hostname) return null;

  return {
    pl_name: plName,
    hostname,
    pl_rade: toFiniteNumberOrNull(row.pl_rade),
    pl_bmasse: toFiniteNumberOrNull(row.pl_bmasse),
    pl_orbper: toFiniteNumberOrNull(row.pl_orbper),
    sy_dist: toFiniteNumberOrNull(row.sy_dist),
    pl_eqt: toFiniteNumberOrNull(row.pl_eqt),
    discoverymethod: toStringOrNull(row.discoverymethod),
    disc_year: toFiniteNumberOrNull(row.disc_year),
  };
}

function buildAdqlQuery(limit: number): string {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));
  return [
    `SELECT TOP ${safeLimit}`,
    'pl_name, hostname, pl_rade, pl_bmasse, pl_orbper, sy_dist, pl_eqt, discoverymethod, disc_year',
    'FROM pscomppars',
    'WHERE pl_name IS NOT NULL AND disc_year IS NOT NULL',
    'ORDER BY disc_year DESC, pl_name ASC',
  ].join(' ');
}

export async function fetchLiveExoplanets(options: {
  limit?: number;
  forceRefresh?: boolean;
}): Promise<ExoplanetApiResponse> {
  const limit = Math.max(1, Math.min(100, Math.floor(options.limit ?? 100)));
  const cacheKey = `pscomppars:top:${limit}`;

  if (!options.forceRefresh) {
    const cached = exoplanetCache.get(cacheKey);
    if (cached) {
      return {
        records: cached.value,
        source: 'nasa_tap_live',
        sourceLabel: 'NASA Exoplanet Archive (TAP API Langsung)',
        sourceUrl: NASA_ARCHIVE_HOME,
        fetchedAt: new Date(cached.storedAt).toISOString(),
        cached: true,
        cacheTtlSeconds: Math.round(CACHE_TTL_MS / 1000),
        count: cached.value.length,
      };
    }
  }

  const adql = buildAdqlQuery(limit);
  const url = `${NASA_TAP_ENDPOINT}?query=${encodeURIComponent(adql)}&format=json`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ASTRA-Astrophysics-Explorer/1.0 (Educational Platform)',
      },
    });

    if (!response.ok) {
      throw new Error(`Server NASA TAP mengembalikan status HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as unknown;
    if (!Array.isArray(payload)) {
      throw new Error('Format respons dari NASA Exoplanet Archive bukan larik JSON yang valid.');
    }

    const records: ExoplanetRecord[] = [];
    for (const item of payload) {
      const normalized = normalizeRecord(item);
      if (normalized) {
        records.push(normalized);
      }
    }

    if (records.length === 0) {
      throw new Error('NASA Exoplanet Archive mengembalikan 0 rekaman eksoplanet valid.');
    }

    exoplanetCache.set(cacheKey, records);

    return {
      records,
      source: 'nasa_tap_live',
      sourceLabel: 'NASA Exoplanet Archive (TAP API Langsung)',
      sourceUrl: NASA_ARCHIVE_HOME,
      fetchedAt: new Date().toISOString(),
      cached: false,
      cacheTtlSeconds: Math.round(CACHE_TTL_MS / 1000),
      count: records.length,
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        `Permintaan ke NASA Exoplanet Archive melewati batas waktu (${REQUEST_TIMEOUT_MS / 1000} detik).`
      );
    }
    throw err instanceof Error
      ? err
      : new Error('Gagal menghubungi layanan NASA Exoplanet Archive.');
  } finally {
    clearTimeout(timeoutId);
  }
}

export function getSampleDemoExoplanets(): ExoplanetApiResponse {
  return {
    records: SAMPLE_DEMO_EXOPLANETS,
    source: 'sample_demo',
    sourceLabel: 'Dataset Sampel Demonstrasi (Bukan Respons API Langsung)',
    sourceUrl: NASA_ARCHIVE_HOME,
    fetchedAt: new Date().toISOString(),
    cached: false,
    cacheTtlSeconds: 0,
    count: SAMPLE_DEMO_EXOPLANETS.length,
    note: 'Dataset sampel kurasi ini disediakan khusus untuk demonstrasi antarmuka ketika koneksi ke NASA TAP API tidak tersedia. Data ini tidak dicampur dengan rekaman API langsung.',
  };
}
