import {
  AiServiceError,
  generateAstraExplanation,
  type AiExplainPayload,
} from '../../server/services/aiService.ts';

interface NetlifyEvent {
  httpMethod?: string;
  body?: string | null;
}

interface NetlifyResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

const BASE_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
};

export async function handler(event: NetlifyEvent): Promise<NetlifyResponse> {
  if (event.httpMethod && event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: BASE_HEADERS,
      body: JSON.stringify({
        error: 'Metode tidak didukung',
        detail: 'Gunakan metode POST untuk endpoint ini.',
      }),
    };
  }

  if (event.body && event.body.length > 65_536) {
    return {
      statusCode: 413,
      headers: BASE_HEADERS,
      body: JSON.stringify({
        error: 'Payload terlalu besar',
        detail: 'Ukuran permintaan melebihi batas aman server.',
      }),
    };
  }

  try {
    const payload = JSON.parse(event.body || '{}') as AiExplainPayload;
    const result = await generateAstraExplanation(payload);
    return {
      statusCode: 200,
      headers: BASE_HEADERS,
      body: JSON.stringify(result),
    };
  } catch (err) {
    if (err instanceof SyntaxError) {
      return {
        statusCode: 400,
        headers: BASE_HEADERS,
        body: JSON.stringify({
          error: 'Format JSON tidak valid',
          detail: 'Pastikan body permintaan berupa JSON yang benar.',
        }),
      };
    }
    if (err instanceof AiServiceError) {
      return {
        statusCode: err.statusCode,
        headers: BASE_HEADERS,
        body: JSON.stringify({
          error: err.errorTitle,
          detail: err.message,
        }),
      };
    }
    return {
      statusCode: 500,
      headers: BASE_HEADERS,
      body: JSON.stringify({
        error: 'Kesalahan internal layanan AI',
        detail: 'Terjadi kendala saat memproses permintaan penjelasan AI.',
      }),
    };
  }
}
