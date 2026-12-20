import { Router, type Request, type Response } from 'express';
import {
  fetchLiveSolarSystem,
  JPL_HORIZONS_HOME,
} from '../services/nasaSolarSystemService.ts';

export const solarSystemRouter = Router();

solarSystemRouter.get('/solar-system/live', async (req: Request, res: Response) => {
  const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';

  try {
    const data = await fetchLiveSolarSystem({ forceRefresh });
    res.setHeader('Cache-Control', 'no-store');
    res.json(data);
  } catch (err) {
    const detail =
      err instanceof Error
        ? err.message
        : 'Terjadi kendala saat mengambil efemeris langsung dari NASA JPL Horizons.';
    res.status(502).json({
      error: 'NASA JPL Horizons tidak dapat dijangkau',
      detail,
      sourceUrl: JPL_HORIZONS_HOME,
      timestamp: new Date().toISOString(),
    });
  }
});
