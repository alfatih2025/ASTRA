import { Router, type Request, type Response } from 'express';
import {
  fetchLiveExoplanets,
  getSampleDemoExoplanets,
  NASA_ARCHIVE_HOME,
} from '../services/nasaExoplanetService.ts';
import type { ExoplanetApiError } from '../../src/types/exoplanet.ts';

export const exoplanetsRouter = Router();

exoplanetsRouter.get('/exoplanets', async (req: Request, res: Response) => {
  const rawLimit = Number(req.query.limit);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(100, Math.floor(rawLimit)))
    : 100;
  const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';

  try {
    const data = await fetchLiveExoplanets({ limit, forceRefresh });
    res.setHeader('Cache-Control', 'no-store');
    res.json(data);
  } catch (err) {
    const detail =
      err instanceof Error
        ? err.message
        : 'Terjadi kesalahan saat memuat data dari NASA Exoplanet Archive.';

    const body: ExoplanetApiError = {
      error: 'NASA Exoplanet Archive tidak dapat dijangkau',
      detail,
      sourceUrl: NASA_ARCHIVE_HOME,
      timestamp: new Date().toISOString(),
      sampleAvailable: true,
    };

    res.status(502).json(body);
  }
});

exoplanetsRouter.get('/exoplanets/sample', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getSampleDemoExoplanets());
});
