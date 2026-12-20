import { MemoryCache } from '../utils/cache.ts';
import { parseHorizonsVectorResult } from '../utils/jplHorizonsParser.ts';

export const JPL_HORIZONS_HOME = 'https://ssd.jpl.nasa.gov/horizons/';
const JPL_HORIZONS_API = 'https://ssd.jpl.nasa.gov/api/horizons.api';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit

export interface LiveSolarPlanetState {
  id: string;
  naifId: string;
  name: string;
  epochLabel: string;
  xAu: number;
  yAu: number;
  zAu: number;
  distanceAu: number;
  speedKms: number;
  eclipticLongitudeDeg: number;
  eclipticLatitudeDeg: number;
}

export interface SolarSystemLiveApiResponse {
  planets: LiveSolarPlanetState[];
  source: 'nasa_jpl_horizons_live';
  sourceLabel: string;
  sourceUrl: string;
  epochUtc: string;
  fetchedAt: string;
  cached: boolean;
  cacheTtlSeconds: number;
}

const PLANET_TARGETS: ReadonlyArray<{ id: string; naifId: string; name: string }> = [
  { id: 'mercury', naifId: '199', name: 'Merkurius' },
  { id: 'venus', naifId: '299', name: 'Venus' },
  { id: 'earth', naifId: '399', name: 'Bumi' },
  { id: 'mars', naifId: '499', name: 'Mars' },
  { id: 'jupiter', naifId: '599', name: 'Jupiter' },
  { id: 'saturn', naifId: '699', name: 'Saturnus' },
  { id: 'uranus', naifId: '799', name: 'Uranus' },
  { id: 'neptune', naifId: '899', name: 'Neptunus' },
];

const cache = new MemoryCache<SolarSystemLiveApiResponse>(CACHE_TTL_MS);

function formatHorizonsTime(date: Date): string {
  // Format: YYYY-MM-DD HH:MM (UTC)
  return date.toISOString().slice(0, 16).replace('T', ' ');
}

async function fetchPlanetVector(
  target: { id: string; naifId: string; name: string },
  startTime: string,
  stopTime: string
): Promise<LiveSolarPlanetState> {
  const params = new URLSearchParams({
    format: 'json',
    COMMAND: `'${target.naifId}'`,
    OBJ_DATA: "'NO'",
    MAKE_EPHEM: "'YES'",
    EPHEM_TYPE: "'VECTORS'",
    CENTER: "'500@10'",
    START_TIME: `'${startTime}'`,
    STOP_TIME: `'${stopTime}'`,
    STEP_SIZE: "'1m'",
    OUT_UNITS: "'AU-D'",
    VEC_TABLE: "'2'",
    REF_PLANE: "'ECLIPTIC'",
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 11_000);

  try {
    const response = await fetch(`${JPL_HORIZONS_API}?${params.toString()}`, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ASTRA-Astrophysics-Platform/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`NASA JPL Horizons mengembalikan HTTP ${response.status} untuk ${target.name}.`);
    }

    const json = (await response.json()) as { result?: string; error?: string };
    if (!json.result) {
      throw new Error(json.error || `Respons kosong dari NASA JPL Horizons untuk ${target.name}.`);
    }

    const parsed = parseHorizonsVectorResult(json.result);
    if (!parsed) {
      throw new Error(`Gagal membaca vektor posisi ${target.name} dari NASA JPL Horizons.`);
    }

    return {
      id: target.id,
      naifId: target.naifId,
      name: target.name,
      epochLabel: parsed.epochLabel,
      xAu: parsed.xAu,
      yAu: parsed.yAu,
      zAu: parsed.zAu,
      distanceAu: parsed.distanceAu,
      speedKms: parsed.speedKms,
      eclipticLongitudeDeg: parsed.eclipticLongitudeDeg,
      eclipticLatitudeDeg: parsed.eclipticLatitudeDeg,
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`Permintaan ke NASA JPL Horizons untuk ${target.name} melewati batas waktu.`);
    }
    throw err instanceof Error
      ? err
      : new Error(`Gagal menghubungi NASA JPL Horizons untuk ${target.name}.`);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchPlanetVectorWithRetry(
  target: { id: string; naifId: string; name: string },
  startTime: string,
  stopTime: string
): Promise<LiveSolarPlanetState> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await fetchPlanetVector(target, startTime, stopTime);
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : '';
      const retryable = msg.includes('HTTP 503') || msg.includes('HTTP 429') || msg.includes('batas waktu');
      if (!retryable || attempt === 2) break;
      await new Promise((r) => setTimeout(r, 320 * (attempt + 1)));
    }
  }
  throw lastErr;
}

export async function fetchLiveSolarSystem(
  options: { forceRefresh?: boolean } = {}
): Promise<SolarSystemLiveApiResponse> {
  const cacheKey = 'solar_system_live_8planets';
  if (!options.forceRefresh) {
    const cached = cache.get(cacheKey);
    if (cached) {
      return { ...cached.value, cached: true };
    }
  }

  const now = new Date();
  const stop = new Date(now.getTime() + 60_000);
  const startTime = formatHorizonsTime(now);
  const stopTime = formatHorizonsTime(stop);

  // NASA JPL Horizons throttles large bursts of simultaneous requests with HTTP 503.
  // Fetch in pairs with short spacing for reliable live ephemeris responses.
  const planets: LiveSolarPlanetState[] = [];
  for (let i = 0; i < PLANET_TARGETS.length; i += 2) {
    const batch = PLANET_TARGETS.slice(i, i + 2);
    const batchResults = await Promise.all(
      batch.map((target) => fetchPlanetVectorWithRetry(target, startTime, stopTime))
    );
    planets.push(...batchResults);
    if (i + 2 < PLANET_TARGETS.length) {
      await new Promise((r) => setTimeout(r, 120));
    }
  }

  const payload: SolarSystemLiveApiResponse = {
    planets,
    source: 'nasa_jpl_horizons_live',
    sourceLabel: 'NASA JPL Horizons API (Langsung)',
    sourceUrl: JPL_HORIZONS_HOME,
    epochUtc: now.toISOString(),
    fetchedAt: now.toISOString(),
    cached: false,
    cacheTtlSeconds: CACHE_TTL_MS / 1000,
  };

  cache.set(cacheKey, payload);
  return payload;
}
