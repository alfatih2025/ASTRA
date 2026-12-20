import { getSampleDemoExoplanets } from '../../server/services/nasaExoplanetService.ts';

interface NetlifyResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export async function handler(): Promise<NetlifyResponse> {
  const data = getSampleDemoExoplanets();
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
    body: JSON.stringify(data),
  };
}
