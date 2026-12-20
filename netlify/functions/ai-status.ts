import { getAiStatus } from '../../server/services/aiService.ts';

interface NetlifyResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export async function handler(): Promise<NetlifyResponse> {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(getAiStatus()),
  };
}
