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

    const contentType = response.headers.get('content-type') ?? '';
    const isJson = contentType.toLowerCase().includes('application/json');

    if (!isJson) {
      throw new Error(
        'Endpoint backend /api/exoplanets tidak mengembalikan JSON. Jika di-deploy ke Netlify, pastikan file netlify.toml dan folder netlify/functions ikut ter-deploy (hubungkan melalui Git, bukan unggah manual folder dist saja).'
      );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errMsg =
        data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string'
          ? data.detail
          : `Permintaan gagal dengan kode HTTP ${response.status}.`;
      throw new Error(errMsg);
    }

    if (data === null) {
      throw new Error('Respons server kosong atau format JSON tidak valid.');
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
