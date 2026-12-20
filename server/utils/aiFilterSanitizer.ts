export type RadiusCategory = 'all' | 'terrestrial' | 'super_earth' | 'neptune' | 'jupiter';
export type TempCategory = 'all' | 'cold' | 'temperate' | 'hot';

export interface SanitizedExoplanetFilters {
  search: string;
  method: string;
  yearMin: string;
  yearMax: string;
  radiusCategory: RadiusCategory;
  periodMax: string;
  tempCategory: TempCategory;
}

const VALID_RADIUS: ReadonlySet<RadiusCategory> = new Set([
  'all',
  'terrestrial',
  'super_earth',
  'neptune',
  'jupiter',
]);

const VALID_TEMP: ReadonlySet<TempCategory> = new Set(['all', 'cold', 'temperate', 'hot']);

export const FREE_GEMINI_MODELS = ['gemini-helium', 'gemini-3.5-flash-lite'] as const;
export type AllowedGeminiModel = (typeof FREE_GEMINI_MODELS)[number];

export const DEFAULT_FREE_OPENROUTER_MODELS = [
  'openrouter/free',
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'meta-llama/llama-3.2-3b-instruct:free',
] as const;

export function isAllowedOpenRouterFreeModel(model: string | undefined | null): boolean {
  if (!model || typeof model !== 'string') return false;
  const trimmed = model.trim();
  if (!trimmed || trimmed.length > 120) return false;
  return trimmed === 'openrouter/free' || trimmed.endsWith(':free');
}

export function buildOpenRouterFreeModelList(configuredModel?: string): string[] {
  const result: string[] = [];
  if (configuredModel && isAllowedOpenRouterFreeModel(configuredModel)) {
    result.push(configuredModel.trim());
  }
  for (const m of DEFAULT_FREE_OPENROUTER_MODELS) {
    if (!result.includes(m)) result.push(m);
  }
  return result;
}

export function sanitizePositiveNumberString(value: unknown, min = 0, max = 1_000_000): string {
  if (value === null || value === undefined || value === '') return '';
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num) || num < min || num > max) return '';
  return String(num);
}

export function sanitizeYearString(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isInteger(num) || num < 1988 || num > 2100) return '';
  return String(num);
}

export function sanitizeAiFilters(
  raw: unknown,
  availableMethods: string[] = []
): SanitizedExoplanetFilters {
  const empty: SanitizedExoplanetFilters = {
    search: '',
    method: 'all',
    yearMin: '',
    yearMax: '',
    radiusCategory: 'all',
    periodMax: '',
    tempCategory: 'all',
  };

  if (!raw || typeof raw !== 'object') return empty;
  const obj = raw as Record<string, unknown>;

  const rawSearch = typeof obj.search === 'string' ? obj.search.trim().slice(0, 80) : '';

  let method = 'all';
  if (typeof obj.method === 'string' && obj.method.trim() && obj.method.trim().toLowerCase() !== 'all') {
    const candidate = obj.method.trim();
    const matched = availableMethods.find((m) => m.toLowerCase() === candidate.toLowerCase());
    if (matched) {
      method = matched;
    } else if (availableMethods.length === 0 && candidate.length <= 60) {
      method = candidate;
    }
  }

  const rawRadius = typeof obj.radiusCategory === 'string' ? obj.radiusCategory.trim() : 'all';
  const radiusCategory: RadiusCategory = VALID_RADIUS.has(rawRadius as RadiusCategory)
    ? (rawRadius as RadiusCategory)
    : 'all';

  const rawTemp = typeof obj.tempCategory === 'string' ? obj.tempCategory.trim() : 'all';
  const tempCategory: TempCategory = VALID_TEMP.has(rawTemp as TempCategory)
    ? (rawTemp as TempCategory)
    : 'all';

  let yearMin = sanitizeYearString(obj.yearMin);
  let yearMax = sanitizeYearString(obj.yearMax);
  if (yearMin && yearMax && Number(yearMin) > Number(yearMax)) {
    const swap = yearMin;
    yearMin = yearMax;
    yearMax = swap;
  }

  const periodMax = sanitizePositiveNumberString(obj.periodMax, 0.01, 100_000);

  return {
    search: rawSearch,
    method,
    yearMin,
    yearMax,
    radiusCategory,
    periodMax,
    tempCategory,
  };
}

export function extractJsonObjectFromText(text: string): Record<string, unknown> | null {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();

  // Direct parse first
  try {
    const direct = JSON.parse(trimmed);
    if (direct && typeof direct === 'object' && !Array.isArray(direct)) {
      return direct as Record<string, unknown>;
    }
  } catch {
    // Fall through to fence/brace extraction
  }

  // Strip ```json ... ``` code fences
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      const parsed = JSON.parse(fenceMatch[1].trim());
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Fall through to outer braces
    }
  }

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      const sliced = JSON.parse(trimmed.slice(start, end + 1));
      if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) {
        return sliced as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function formatValueOrUnavailable(value: unknown, unit = '', decimals = 2): string {
  if (value === null || value === undefined || value === '') return 'Tidak tersedia';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 'Tidak tersedia';
    return unit ? `${value.toFixed(decimals)} ${unit}` : value.toFixed(decimals);
  }
  const str = String(value).trim();
  return str || 'Tidak tersedia';
}
