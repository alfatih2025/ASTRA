import { GoogleGenAI } from '@google/genai';
import {
  buildOpenRouterFreeModelList,
  extractJsonObjectFromText,
  FREE_GEMINI_MODELS,
  formatValueOrUnavailable,
  sanitizeAiFilters,
  type SanitizedExoplanetFilters,
} from '../utils/aiFilterSanitizer.ts';

export type AiProviderChoice = 'auto' | 'gemini' | 'openrouter';
export type AiProviderUsed = 'gemini' | 'openrouter';
export type AiExplainMode =
  | 'exoplanet_detail'
  | 'exoplanet_compare'
  | 'transit_tutor'
  | 'gravity_tutor'
  | 'spectrum_tutor'
  | 'library_explain';

export type AudienceLevel = 'pelajar' | 'umum' | 'mahasiswa';

export interface AiStatusResult {
  geminiConfigured: boolean;
  openrouterConfigured: boolean;
  defaultModels: {
    gemini: string;
    openrouter: string;
  };
}

export interface AiExplainPayload {
  mode: AiExplainMode;
  provider?: AiProviderChoice;
  question?: string;
  level?: AudienceLevel;
  context: Record<string, unknown>;
}

export interface AiExplainResult {
  text: string;
  providerUsed: AiProviderUsed;
  modelUsed: string;
  generatedAt: string;
  notice: string;
}

export interface AiFilterPayload {
  query: string;
  availableMethods?: string[];
  provider?: AiProviderChoice;
}

export interface AiFilterResult {
  filters: SanitizedExoplanetFilters;
  explanation: string;
  providerUsed: AiProviderUsed;
  modelUsed: string;
  generatedAt: string;
}

export class AiServiceError extends Error {
  statusCode: number;
  errorTitle: string;

  constructor(statusCode: number, errorTitle: string, detail: string) {
    super(detail);
    this.name = 'AiServiceError';
    this.statusCode = statusCode;
    this.errorTitle = errorTitle;
  }
}

const AI_NOTICE =
  'Penjelasan berbantuan AI — terpisah dari data observasi NASA dan hasil perhitungan eksak simulasi.';

const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

const VALID_MODES: ReadonlySet<AiExplainMode> = new Set([
  'exoplanet_detail',
  'exoplanet_compare',
  'transit_tutor',
  'gravity_tutor',
  'spectrum_tutor',
  'library_explain',
]);

const VALID_PROVIDERS: ReadonlySet<AiProviderChoice> = new Set(['auto', 'gemini', 'openrouter']);
const VALID_LEVELS: ReadonlySet<AudienceLevel> = new Set(['pelajar', 'umum', 'mahasiswa']);

function getGeminiApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return undefined;
  return key;
}

function getOpenRouterApiKey(): string | undefined {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key || key === 'MY_OPENROUTER_API_KEY') return undefined;
  return key;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export function getAiStatus(): AiStatusResult {
  const openRouterList = buildOpenRouterFreeModelList(process.env.OPENROUTER_MODEL);
  return {
    geminiConfigured: Boolean(getGeminiApiKey()),
    openrouterConfigured: Boolean(getOpenRouterApiKey()),
    defaultModels: {
      gemini: FREE_GEMINI_MODELS[0],
      openrouter: openRouterList[0],
    },
  };
}

function normalizeProvider(raw: unknown): AiProviderChoice {
  if (typeof raw === 'string' && VALID_PROVIDERS.has(raw as AiProviderChoice)) {
    return raw as AiProviderChoice;
  }
  return 'auto';
}

function safeStr(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function buildSystemInstruction(mode: AiExplainMode, level: AudienceLevel): string {
  const levelGuide =
    level === 'pelajar'
      ? 'Gunakan bahasa sederhana setingkat pelajar SMA dengan analogi singkat bila membantu.'
      : level === 'mahasiswa'
        ? 'Gunakan terminologi astrofisika formal setingkat mahasiswa dengan penjelasan fisis yang presisi.'
        : 'Gunakan bahasa populer yang jelas, ramah pembaca umum, tanpa jargon berlebihan.';

  const core = [
    'Anda adalah asisten edukasi astrofisika untuk platform ilmiah ASTRA.',
    'Seluruh jawaban WAJIB dalam Bahasa Indonesia yang jernih, akurat, dan terstruktur ringkas (maksimal 3-4 paragraf pendek atau poin singkat tanpa markdown rumit).',
    'Aturan integritas ilmiah yang mutlak:',
    '1. Gunakan HANYA angka dan parameter yang diberikan dalam konteks. Jangan pernah mengarang nilai baru untuk kolom yang bertuliskan "Tidak tersedia".',
    '2. Jika suatu parameter tidak tersedia, sebutkan secara jujur keterbatasan data tersebut.',
    '3. Jangan mengklaim bahwa analisis Anda adalah data NASA baru atau pengukuran observasi langsung.',
    '4. Gunakan satuan SI atau astronomi standar (R⊕, M⊕, AU, pc, K, nm, km/s, ppm).',
    levelGuide,
  ];

  if (mode === 'exoplanet_detail') {
    core.push('Fokus menjelaskan karakteristik fisik eksoplanet terpilih, perbandingan intuitif dengan Bumi/Jupiter jika data tersedia, dan makna metode penemuannya.');
  } else if (mode === 'exoplanet_compare') {
    core.push('Fokus membandingkan eksoplanet terpilih secara objektif: perbedaan ukuran, massa, periode orbit, suhu, dan jarak berdasarkan angka yang tersedia saja.');
  } else if (mode === 'transit_tutor') {
    core.push('Fokus menjelaskan bagaimana rasio radius (Rp/Rs) dan parameter impak (b) saat ini memengaruhi kedalaman transit, bentuk kurva cahaya, dan apakah transit bersifat penuh atau menyerempet.');
  } else if (mode === 'gravity_tutor') {
    core.push('Fokus menjelaskan hubungan massa bintang pusat dan radius orbit saat ini terhadap kecepatan orbit v = √(GM/r), periode orbit Hukum III Kepler, dan percepatan gravitasi.');
  } else if (mode === 'spectrum_tutor') {
    core.push('Fokus menjelaskan mengapa bintang pada suhu fotosfer model ini memancarkan puncak panjang gelombang λmax tersebut menurut Hukum Wien dan distribusi Planck, serta mengapa warna visualnya tampak demikian.');
  } else if (mode === 'library_explain') {
    core.push('Fokus menyederhanakan konsep ilmiah dari Pustaka Sains ASTRA beserta intuisi rumusnya tanpa mengubah makna fisika.');
  }

  return core.join('\n');
}

function buildExplainPrompt(payload: AiExplainPayload): { system: string; prompt: string } {
  const mode = payload.mode;
  const ctx = payload.context && typeof payload.context === 'object' ? payload.context : {};
  const level: AudienceLevel =
    payload.level && VALID_LEVELS.has(payload.level) ? payload.level : 'umum';
  const question = safeStr(payload.question, 400);

  let dataBlock = '';

  if (mode === 'exoplanet_detail') {
    dataBlock = [
      `Sumber dataset: ${safeStr(ctx.sourceLabel, 120) || 'NASA Exoplanet Archive'}`,
      `Nama planet: ${formatValueOrUnavailable(ctx.pl_name)}`,
      `Bintang induk: ${formatValueOrUnavailable(ctx.hostname)}`,
      `Radius (pl_rade): ${formatValueOrUnavailable(ctx.pl_rade, 'R⊕', 3)}`,
      `Massa (pl_bmasse): ${formatValueOrUnavailable(ctx.pl_bmasse, 'M⊕', 3)}`,
      `Periode orbit (pl_orbper): ${formatValueOrUnavailable(ctx.pl_orbper, 'hari', 3)}`,
      `Jarak dari Bumi (sy_dist): ${formatValueOrUnavailable(ctx.sy_dist, 'parsec', 2)}`,
      `Suhu kesetimbangan (pl_eqt): ${formatValueOrUnavailable(ctx.pl_eqt, 'K', 0)}`,
      `Metode penemuan: ${formatValueOrUnavailable(ctx.discoverymethod)}`,
      `Tahun penemuan: ${formatValueOrUnavailable(ctx.disc_year, '', 0)}`,
    ].join('\n');
  } else if (mode === 'exoplanet_compare') {
    const rawPlanets = Array.isArray(ctx.planets) ? ctx.planets.slice(0, 3) : [];
    dataBlock = rawPlanets
      .map((p, idx) => {
        const obj = p && typeof p === 'object' ? (p as Record<string, unknown>) : {};
        return [
          `Planet ${idx + 1}: ${formatValueOrUnavailable(obj.pl_name)} (Bintang: ${formatValueOrUnavailable(obj.hostname)})`,
          `- Radius: ${formatValueOrUnavailable(obj.pl_rade, 'R⊕', 2)}`,
          `- Massa: ${formatValueOrUnavailable(obj.pl_bmasse, 'M⊕', 2)}`,
          `- Periode orbit: ${formatValueOrUnavailable(obj.pl_orbper, 'hari', 2)}`,
          `- Suhu kesetimbangan: ${formatValueOrUnavailable(obj.pl_eqt, 'K', 0)}`,
          `- Jarak: ${formatValueOrUnavailable(obj.sy_dist, 'parsec', 2)}`,
          `- Metode: ${formatValueOrUnavailable(obj.discoverymethod)}`,
        ].join('\n');
      })
      .join('\n\n');
    if (!dataBlock) {
      throw new AiServiceError(400, 'Data perbandingan kosong', 'Pilih minimal 1 eksoplanet terlebih dahulu.');
    }
  } else if (mode === 'transit_tutor') {
    dataBlock = [
      `Rasio radius (Rp/Rs): ${formatValueOrUnavailable(ctx.radiusRatio, '', 3)}`,
      `Parameter impak (b): ${formatValueOrUnavailable(ctx.impactParameter, 'Rs', 2)}`,
      `Fase aktif (x/Rs): ${formatValueOrUnavailable(ctx.phase, '', 2)}`,
      `Fluks ternormalisasi saat ini: ${formatValueOrUnavailable(ctx.currentFlux, '', 5)}`,
      `Kedalaman transit (%): ${formatValueOrUnavailable(ctx.depthPercent, '%', 3)}`,
      `Kedalaman transit (ppm): ${formatValueOrUnavailable(ctx.depthPpm, 'ppm', 0)}`,
      `Pendekatan pusat (Rp/Rs)²: ${formatValueOrUnavailable(ctx.approxCentralDepthFraction, '', 4)}`,
      `Jenis transit: ${ctx.isGrazing ? 'Transit menyerempet (grazing)' : 'Transit penuh'}`,
    ].join('\n');
  } else if (mode === 'gravity_tutor') {
    dataBlock = [
      `Massa bintang pusat: ${formatValueOrUnavailable(ctx.stellarMassSolar, 'M☉', 2)}`,
      `Radius orbit: ${formatValueOrUnavailable(ctx.orbitalRadiusAU, 'AU', 2)}`,
      `Kecepatan orbit: ${formatValueOrUnavailable(ctx.orbitalVelocityKms, 'km/s', 2)}`,
      `Periode orbit: ${formatValueOrUnavailable(ctx.orbitalPeriodYears, 'tahun', 2)} (${formatValueOrUnavailable(ctx.orbitalPeriodDays, 'hari', 1)})`,
      `Percepatan gravitasi: ${formatValueOrUnavailable(ctx.gravitationalAccelerationMs2, 'm/s²', 5)}`,
      `Catatan model: Orbit melingkar sempurna (e = 0), gravitasi Newtonian.`,
    ].join('\n');
  } else if (mode === 'spectrum_tutor') {
    dataBlock = [
      `Suhu fotosfer model: ${formatValueOrUnavailable(ctx.temperatureK, 'K', 0)}`,
      `Panjang gelombang puncak (λmax): ${formatValueOrUnavailable(ctx.peakWavelengthNm, 'nm', 1)}`,
      `Wilayah spektral dominan: ${formatValueOrUnavailable(ctx.dominantRegion)}`,
      `Perkiraan kelas spektral & warna: ${formatValueOrUnavailable(ctx.spectralClassApprox)}`,
      `Catatan model: Radiasi benda hitam ideal (Hukum Planck & Hukum Wien).`,
    ].join('\n');
  } else if (mode === 'library_explain') {
    dataBlock = [
      `Judul konsep: ${safeStr(ctx.title, 150) || 'Tidak tersedia'}`,
      `Kategori: ${safeStr(ctx.category, 80) || 'Tidak tersedia'}`,
      `Persamaan matematis: ${safeStr(ctx.formula, 160) || 'Tidak tersedia'}`,
      `Penjelasan singkat saat ini: ${safeStr(ctx.simpleExplanation, 700)}`,
      `Penjelasan ilmiah saat ini: ${safeStr(ctx.scientificExplanation, 900)}`,
    ].join('\n');
  }

  const taskLine = question
    ? `Pertanyaan spesifik pengguna: "${question}"\nJawab pertanyaan ini berdasarkan konteks data di atas.`
    : mode === 'exoplanet_detail'
      ? 'Berikan ringkasan dan interpretasi ilmiah yang mudah dipahami mengenai eksoplanet ini.'
      : mode === 'exoplanet_compare'
        ? 'Berikan analisis perbandingan utama di antara eksoplanet di atas.'
        : mode === 'library_explain'
          ? 'Berikan penjelasan ulang yang lebih mudah dipahami beserta contoh analogi singkat.'
          : 'Jelaskan fenomena fisika yang sedang terjadi pada konfigurasi parameter simulasi saat ini dan eksperimen kecil apa yang menarik dicoba pengguna selanjutnya.';

  return {
    system: buildSystemInstruction(mode, level),
    prompt: `KONTEKS DATA:\n${dataBlock}\n\nTUGAS:\n${taskLine}`,
  };
}

function classifyUpstreamError(provider: AiProviderUsed, err: unknown): AiServiceError {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('401') || lower.includes('unauthorized')) {
    return new AiServiceError(
      401,
      `Kunci API ${provider === 'gemini' ? 'Gemini AI' : 'NVIDIA AI'} tidak valid`,
      provider === 'gemini'
        ? 'Periksa kembali GEMINI_API_KEY di panel Settings > Secrets (AI Studio) atau Environment Variables (Netlify).'
        : 'Periksa kembali OPENROUTER_API_KEY di panel Settings > Secrets (AI Studio) atau Environment Variables (Netlify).'
    );
  }

  if (lower.includes('permission_denied') || lower.includes('403')) {
    return new AiServiceError(
      403,
      `Akses ${provider === 'gemini' ? 'Gemini AI' : 'NVIDIA AI'} ditolak`,
      'Pastikan kunci API memiliki izin aktif dan dapat mengakses model tier gratis.'
    );
  }

  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('rate limit')) {
    return new AiServiceError(
      429,
      `Batas kuota gratis ${provider === 'gemini' ? 'Gemini AI' : 'NVIDIA AI'} tercapai`,
      'Terlalu banyak permintaan ke model gratis dalam waktu singkat. Coba lagi beberapa saat atau pilih penyedia AI gratis lainnya.'
    );
  }

  if (lower.includes('abort') || lower.includes('timeout')) {
    return new AiServiceError(
      504,
      'Permintaan AI melewati batas waktu',
      'Layanan AI gratis sedang sibuk. Silakan coba beberapa saat lagi.'
    );
  }

  return new AiServiceError(
    502,
    `Layanan ${provider === 'gemini' ? 'Gemini AI' : 'NVIDIA AI'} tidak dapat dijangkau`,
    `Gagal memperoleh respons dari model gratis ${provider === 'gemini' ? 'Gemini AI' : 'NVIDIA AI'}. Silakan coba lagi.`
  );
}

async function callGeminiText(
  systemInstruction: string,
  prompt: string,
  jsonSchema?: Record<string, unknown>
): Promise<{ text: string; modelUsed: string }> {
  const ai = createGeminiClient();
  if (!ai) {
    throw new AiServiceError(
      503,
      'GEMINI_API_KEY belum dikonfigurasi',
      'Tambahkan GEMINI_API_KEY melalui panel Settings > Secrets (AI Studio) atau Environment Variables (Netlify) untuk mengaktifkan model gratis Gemini.'
    );
  }

  let lastError: unknown;
  for (const model of FREE_GEMINI_MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        generation_config: {
          thinking_level: 'low',
        },
        ...(jsonSchema
          ? {
              response_format: {
                type: 'text' as const,
                mime_type: 'application/json' as const,
                schema: jsonSchema,
              },
            }
          : {}),
      });

      const output = interaction.output_text?.trim();
      if (!output) {
        throw new Error(`Model ${model} mengembalikan respons kosong.`);
      }
      return { text: output, modelUsed: model };
    } catch (err) {
      lastError = err;
    }
  }

  throw classifyUpstreamError('gemini', lastError);
}

async function callOpenRouterText(
  systemInstruction: string,
  prompt: string
): Promise<{ text: string; modelUsed: string }> {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) {
    throw new AiServiceError(
      503,
      'OPENROUTER_API_KEY belum dikonfigurasi',
      'Tambahkan OPENROUTER_API_KEY melalui panel Settings > Secrets (AI Studio) atau Environment Variables (Netlify) untuk mengaktifkan model :free OpenRouter.'
    );
  }

  const models = buildOpenRouterFreeModelList(process.env.OPENROUTER_MODEL);
  const referer = process.env.APP_URL?.trim();
  let lastError: unknown;

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25_000);
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-Title': 'ASTRA Astrophysics Platform',
      };
      if (referer && referer !== 'MY_APP_URL') {
        headers['HTTP-Referer'] = referer;
      }

      const response = await fetch(OPENROUTER_ENDPOINT, {
        method: 'POST',
        signal: controller.signal,
        headers,
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: prompt },
          ],
          temperature: 0.35,
          max_tokens: 750,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        const msg = `HTTP ${response.status}: ${errBody.slice(0, 200)}`;
        // Non-retryable auth errors should stop immediately
        if (response.status === 401 || response.status === 403) {
          throw new Error(msg);
        }
        lastError = new Error(msg);
        continue;
      }

      const data = (await response.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string } }>;
      };

      const content = data?.choices?.[0]?.message?.content?.trim();
      if (!content) {
        lastError = new Error(`Model ${model} mengembalikan teks kosong.`);
        continue;
      }

      return {
        text: content,
        modelUsed: typeof data.model === 'string' && data.model.trim() ? data.model.trim() : model,
      };
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      if (errMsg.includes('HTTP 401') || errMsg.includes('HTTP 403')) {
        break;
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw classifyUpstreamError('openrouter', lastError);
}

async function runWithProviderRouting(
  choice: AiProviderChoice,
  systemInstruction: string,
  prompt: string,
  jsonSchema?: Record<string, unknown>
): Promise<{ text: string; providerUsed: AiProviderUsed; modelUsed: string }> {
  const hasGemini = Boolean(getGeminiApiKey());
  const hasOpenRouter = Boolean(getOpenRouterApiKey());

  if (choice === 'gemini') {
    const res = await callGeminiText(systemInstruction, prompt, jsonSchema);
    return { ...res, providerUsed: 'gemini' };
  }

  if (choice === 'openrouter') {
    const res = await callOpenRouterText(systemInstruction, prompt);
    return { ...res, providerUsed: 'openrouter' };
  }

  // Auto routing: prefer Gemini free first, fall back to OpenRouter free if missing or failing
  if (!hasGemini && !hasOpenRouter) {
    throw new AiServiceError(
      503,
      'Belum ada kunci API AI yang dikonfigurasi',
      'Tambahkan GEMINI_API_KEY (Google AI Studio) atau OPENROUTER_API_KEY (OpenRouter) di panel Settings > Secrets (AI Studio) atau Environment Variables (Netlify). Aplikasi hanya mengakses model tier gratis.'
    );
  }

  let firstError: AiServiceError | null = null;

  if (hasGemini) {
    try {
      const res = await callGeminiText(systemInstruction, prompt, jsonSchema);
      return { ...res, providerUsed: 'gemini' };
    } catch (err) {
      firstError =
        err instanceof AiServiceError ? err : classifyUpstreamError('gemini', err);
      if (!hasOpenRouter) throw firstError;
    }
  }

  if (hasOpenRouter) {
    try {
      const res = await callOpenRouterText(systemInstruction, prompt);
      return { ...res, providerUsed: 'openrouter' };
    } catch (err) {
      const secondError =
        err instanceof AiServiceError ? err : classifyUpstreamError('openrouter', err);
      throw firstError ?? secondError;
    }
  }

  throw (
    firstError ??
    new AiServiceError(
      503,
      'Layanan AI belum tersedia',
      'Tidak ada penyedia AI gratis yang aktif saat ini.'
    )
  );
}

export async function generateAstraExplanation(
  payload: AiExplainPayload
): Promise<AiExplainResult> {
  if (!payload || !VALID_MODES.has(payload.mode)) {
    throw new AiServiceError(400, 'Mode analisis tidak valid', 'Pilih mode penjelasan AI yang didukung ASTRA.');
  }

  const provider = normalizeProvider(payload.provider);
  const { system, prompt } = buildExplainPrompt(payload);
  const result = await runWithProviderRouting(provider, system, prompt);

  return {
    text: result.text,
    providerUsed: result.providerUsed,
    modelUsed: result.modelUsed,
    generatedAt: new Date().toISOString(),
    notice: AI_NOTICE,
  };
}

export async function parseNaturalLanguageFilter(
  payload: AiFilterPayload
): Promise<AiFilterResult> {
  const query = safeStr(payload?.query, 280);
  if (!query) {
    throw new AiServiceError(
      400,
      'Pertanyaan filter kosong',
      'Ketik kriteria pencarian eksoplanet dalam Bahasa Indonesia terlebih dahulu.'
    );
  }

  const availableMethods = Array.isArray(payload.availableMethods)
    ? payload.availableMethods
        .filter((m): m is string => typeof m === 'string' && m.trim().length > 0)
        .map((m) => m.trim().slice(0, 60))
        .slice(0, 25)
    : [];

  const provider = normalizeProvider(payload.provider);

  const methodListText =
    availableMethods.length > 0 ? availableMethods.join(', ') : 'Transit, Radial Velocity, Imaging, Microlensing';

  const systemInstruction = [
    'Anda adalah penerjemah filter database eksoplanet NASA untuk platform ASTRA.',
    'Tugas Anda HANYA mengubah kalimat pencarian Bahasa Indonesia menjadi objek JSON terstruktur.',
    'Keluarkan HANYA objek JSON valid tanpa teks tambahan di luar JSON.',
    'Aturan pemetaan kolom:',
    '- search: nama planet/bintang tertentu jika disebutkan pengguna, jika tidak string kosong "".',
    `- method: harus salah satu dari [${methodListText}] jika disebutkan, atau "all".`,
    '- radiusCategory: "terrestrial" (≤1.25 R⊕ / batuan / mirip Bumi), "super_earth" (1.25–2.5 R⊕ / bumi-super), "neptune" (2.5–6 R⊕ / sub-neptunus), "jupiter" (>6 R⊕ / raksasa gas), atau "all".',
    '- tempCategory: "cold" (<200 K / dingin), "temperate" (200–350 K / sedang / hangat / layak huni), "hot" (>350 K / panas), atau "all".',
    '- periodMax: angka maksimal periode orbit dalam hari (string angka seperti "30" atau "").',
    '- yearMin: tahun penemuan awal (string 4 digit seperti "2020" atau "").',
    '- yearMax: tahun penemuan akhir (string 4 digit seperti "2026" atau "").',
    '- explanation: 1 kalimat singkat dalam Bahasa Indonesia yang menjelaskan filter yang diterapkan.',
  ].join('\n');

  const prompt = `Permintaan filter pengguna: "${query}"`;

  const jsonSchema: Record<string, unknown> = {
    type: 'object',
    properties: {
      search: { type: 'string' },
      method: { type: 'string' },
      radiusCategory: { type: 'string' },
      tempCategory: { type: 'string' },
      periodMax: { type: 'string' },
      yearMin: { type: 'string' },
      yearMax: { type: 'string' },
      explanation: { type: 'string' },
    },
    required: [
      'search',
      'method',
      'radiusCategory',
      'tempCategory',
      'periodMax',
      'yearMin',
      'yearMax',
      'explanation',
    ],
  };

  const result = await runWithProviderRouting(provider, systemInstruction, prompt, jsonSchema);
  const parsed = extractJsonObjectFromText(result.text);

  if (!parsed) {
    throw new AiServiceError(
      502,
      'Format respons filter AI tidak valid',
      'Model gratis gagal mengembalikan filter terstruktur. Silakan coba rumuskan ulang pertanyaan Anda.'
    );
  }

  const rawFilterObj =
    parsed.filters && typeof parsed.filters === 'object' ? parsed.filters : parsed;
  const filters = sanitizeAiFilters(rawFilterObj, availableMethods);
  const explanation =
    typeof parsed.explanation === 'string' && parsed.explanation.trim()
      ? parsed.explanation.trim().slice(0, 260)
      : 'Filter diterapkan berdasarkan permintaan Anda.';

  return {
    filters,
    explanation,
    providerUsed: result.providerUsed,
    modelUsed: result.modelUsed,
    generatedAt: new Date().toISOString(),
  };
}
