import type { ExoplanetFilters } from './exoplanet';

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

export interface AiStatusResponse {
  geminiConfigured: boolean;
  openrouterConfigured: boolean;
  defaultModels: {
    gemini: string;
    openrouter: string;
  };
}

export interface AiExplainRequest {
  mode: AiExplainMode;
  provider: AiProviderChoice;
  question?: string;
  level?: AudienceLevel;
  context: Record<string, unknown>;
}

export interface AiExplainResponse {
  text: string;
  providerUsed: AiProviderUsed;
  modelUsed: string;
  generatedAt: string;
  notice: string;
}

export interface AiFilterRequest {
  query: string;
  availableMethods: string[];
  provider: AiProviderChoice;
}

export interface AiFilterResponse {
  filters: ExoplanetFilters;
  explanation: string;
  providerUsed: AiProviderUsed;
  modelUsed: string;
  generatedAt: string;
}
