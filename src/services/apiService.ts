export async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 15_000
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errMsg =
        data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string'
          ? data.detail
          : `Permintaan gagal dengan kode HTTP ${response.status}.`;
      throw new Error(errMsg);
    }

    return data as T;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`Permintaan melewati batas waktu (${timeoutMs / 1000} detik).`);
    }
    throw err instanceof Error ? err : new Error('Terjadi kesalahan jaringan.');
  } finally {
    clearTimeout(timeoutId);
  }
}
