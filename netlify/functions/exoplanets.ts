import { fetchLiveExoplanets, NASA_ARCHIVE_HOME } from '../../server/services/nasaExoplanetService.ts';

interface NetlifyEvent {
  queryStringParameters?: Record<string, string | undefined> | null;
}

interface NetlifyResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export async function handler(event: NetlifyEvent): Promise<NetlifyResponse> {
  const params = event.queryStringParameters ?? {};
  const rawLimit = Number(params.limit);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(100, Math.floor(rawLimit)))
    : 100;
  const forceRefresh = params.refresh === '1' || params.refresh === 'true';

  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  };

  try {
    const data = await fetchLiveExoplanets({ limit, forceRefresh });
    return {
      statusCode: 200,
      headers: {
        ...baseHeaders,
        'Cache-Control': forceRefresh
          ? 'no-store'
          : 'public, s-maxage=900, stale-while-revalidate=300',
      },
      body: JSON.stringify(data),
    };
  } catch (err) {
    const detail =
      err instanceof Error
        ? err.message
        : 'Terjadi kesalahan saat memuat data dari NASA Exoplanet Archive.';

    return {
      statusCode: 502,
      headers: {
        ...baseHeaders,
        'Cache-Control': 'no-store',
      },
      body: JSON.stringify({
        error: 'NASA Exoplanet Archive tidak dapat dijangkau',
        detail,
        sourceUrl: NASA_ARCHIVE_HOME,
        timestamp: new Date().toISOString(),
        sampleAvailable: true,
      }),
    };
  }
}
