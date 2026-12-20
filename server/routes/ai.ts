import { Router, type Request, type Response } from 'express';
import {
  AiServiceError,
  generateAstraExplanation,
  getAiStatus,
  parseNaturalLanguageFilter,
  type AiExplainPayload,
  type AiFilterPayload,
} from '../services/aiService.ts';

export const aiRouter = Router();

aiRouter.get('/ai/status', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getAiStatus());
});

aiRouter.post('/ai/explain', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const body = (req.body ?? {}) as AiExplainPayload;
    const result = await generateAstraExplanation(body);
    res.json(result);
  } catch (err) {
    if (err instanceof AiServiceError) {
      res.status(err.statusCode).json({
        error: err.errorTitle,
        detail: err.message,
      });
      return;
    }
    res.status(500).json({
      error: 'Kesalahan internal layanan AI',
      detail: 'Terjadi kendala saat memproses permintaan penjelasan AI.',
    });
  }
});

aiRouter.post('/ai/filter', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const body = (req.body ?? {}) as AiFilterPayload;
    const result = await parseNaturalLanguageFilter(body);
    res.json(result);
  } catch (err) {
    if (err instanceof AiServiceError) {
      res.status(err.statusCode).json({
        error: err.errorTitle,
        detail: err.message,
      });
      return;
    }
    res.status(500).json({
      error: 'Kesalahan internal filter AI',
      detail: 'Terjadi kendala saat menerjemahkan filter eksoplanet dengan AI.',
    });
  }
});
