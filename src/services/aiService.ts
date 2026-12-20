import type {
  AiExplainRequest,
  AiExplainResponse,
  AiFilterRequest,
  AiFilterResponse,
  AiStatusResponse,
} from '../types/ai';

const AI_TIMEOUT_MS = 32_000;

async function requestAiJson<T>(
  url: string,
  options: RequestInit,
  timeoutMs = AI_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers ?? {}),
      },
    });

    const contentType = response.headers.get('content-type') ?? '';
    const isJson = contentType.toLowerCase().includes('application/json');

    if (!isJson) {
      throw new Error(
        'Endpoint AI backend tidak mengembalikan JSON. Pastikan file netlify.toml dan folder netlify/functions ikut ter-deploy.'
      );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorTitle =
        data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
          ? data.error
          : `Permintaan AI gagal (HTTP ${response.status})`;
      const errorDetail =
        data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string'
          ? data.detail
          : '';
      throw new Error(errorDetail ? `${errorTitle}: ${errorDetail}` : errorTitle);
    }

    if (!data) {
      throw new Error('Respons server AI kosong atau tidak valid.');
    }

    return data as T;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        `Permintaan AI melewati batas waktu (${Math.round(timeoutMs / 1000)} detik). Model gratis mungkin sedang sibuk, silakan coba lagi.`
      );
    }
    throw err instanceof Error ? err : new Error('Terjadi kesalahan jaringan saat menghubungi AI.');
  } finally {
    clearTimeout(timeoutId);
  }
}

export function fetchAiStatus(): Promise<AiStatusResponse> {
  return requestAiJson<AiStatusResponse>('/api/ai/status', { method: 'GET' }, 10_000);
}

export function requestAiExplanation(payload: AiExplainRequest): Promise<AiExplainResponse> {
  return requestAiJson<AiExplainResponse>('/api/ai/explain', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function requestSmartFilter(payload: AiFilterRequest): Promise<AiFilterResponse> {
  return requestAiJson<AiFilterResponse>('/api/ai/filter', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
