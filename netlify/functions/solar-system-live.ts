import {
  fetchLiveSolarSystem,
  JPL_HORIZONS_HOME,
} from '../../server/services/nasaSolarSystemService.ts';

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
  const forceRefresh = params.refresh === '1' || params.refresh === 'true';

  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  };

  try {
    const data = await fetchLiveSolarSystem({ forceRefresh });
    return {
      statusCode: 200,
      headers: {
        ...baseHeaders,
        'Cache-Control': forceRefresh
          ? 'no-store'
          : 'public, s-maxage=300, stale-while-revalidate=120',
      },
      body: JSON.stringify(data),
    };
  } catch (err) {
    const detail =
      err instanceof Error
        ? err.message
        : 'Terjadi kendala saat mengambil efemeris langsung dari NASA JPL Horizons.';
    return {
      statusCode: 502,
      headers: {
        ...baseHeaders,
        'Cache-Control': 'no-store',
      },
      body: JSON.stringify({
        error: 'NASA JPL Horizons tidak dapat dijangkau',
        detail,
        sourceUrl: JPL_HORIZONS_HOME,
        timestamp: new Date().toISOString(),
      }),
    };
  }
}
