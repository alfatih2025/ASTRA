import { useState } from 'react';
import { AlertTriangle, Loader2, Sparkles } from 'lucide-react';
import { requestSmartFilter } from '../../services/aiService';
import type { AiProviderChoice } from '../../types/ai';
import type { ExoplanetFilters } from '../../types/exoplanet';

interface AiSmartFilterBarProps {
  availableMethods: string[];
  onApplyFilters: (filters: ExoplanetFilters, explanation: string) => void;
}

const EXAMPLE_PROMPTS = [
  'Bumi-super suhu sedang metode Transit',
  'Raksasa gas panas dengan periode kurang dari 10 hari',
  'Planet batuan yang ditemukan sejak 2022',
];

export function AiSmartFilterBar({ availableMethods, onApplyFilters }: AiSmartFilterBarProps) {
  const [query, setQuery] = useState('');
  const [provider, setProvider] = useState<AiProviderChoice>('auto');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<{
    explanation: string;
    providerUsed: string;
    modelUsed: string;
  } | null>(null);

  const runSmartFilter = async (textToRun: string) => {
    const trimmed = textToRun.trim();
    if (!trimmed) return;

    setIsLoading(true);
    setError(null);
    setLastSummary(null);

    try {
      const res = await requestSmartFilter({
        query: trimmed,
        availableMethods,
        provider,
      });
      onApplyFilters(res.filters, res.explanation);
      setLastSummary({
        explanation: res.explanation,
        providerUsed: res.providerUsed === 'gemini' ? 'Gemini Free' : 'OpenRouter Free',
        modelUsed: res.modelUsed,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menerjemahkan filter dengan AI.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      data-testid="ai-smart-filter-bar"
      className="mb-4 rounded-xl border border-[rgba(145,119,255,0.24)] bg-[#111C32]/85 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F3F6FF]">
          <Sparkles className="h-3.5 w-3.5 text-[#9177FF]" aria-hidden="true" />
          <span>Filter Pintar AI (Bahasa Alami)</span>
        </div>
        <select
          aria-label="Penyedia AI untuk Filter Pintar"
          value={provider}
          onChange={(e) => setProvider(e.target.value as AiProviderChoice)}
          className="rounded-md border border-[rgba(148,179,255,0.2)] bg-[#0D1426] px-2 py-1 text-[11px] text-[#F3F6FF] focus:border-[#42D9FF] focus:outline-none"
        >
          <option value="auto">Otomatis (Gratis)</option>
          <option value="gemini">Gemini Free</option>
          <option value="openrouter">OpenRouter Free</option>
        </select>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSmartFilter(query);
        }}
        className="mt-2.5 flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          value={query}
          maxLength={250}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Contoh: "Planet seukuran Bumi bersuhu sedang dari metode Transit"'
          aria-label="Kriteria pencarian bahasa alami"
          className="flex-1 rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#0D1426] px-3 py-2 text-xs text-[#F3F6FF] placeholder:text-[#9BAAC4]/60 focus:border-[#9177FF] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#9177FF] px-4 py-2 text-xs font-semibold text-[#070B18] hover:bg-[#A692FF] disabled:opacity-55 whitespace-nowrap"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Menerjemahkan...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Terapkan Filter AI
            </>
          )}
        </button>
      </form>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#9BAAC4]">
        <span>Contoh:</span>
        {EXAMPLE_PROMPTS.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setQuery(example);
              void runSmartFilter(example);
            }}
            disabled={isLoading}
            className="text-left text-[#42D9FF] hover:underline disabled:opacity-50"
          >
            “{example}”
          </button>
        ))}
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 p-2.5 text-xs text-amber-100"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {lastSummary ? (
        <p className="mt-2.5 text-xs text-[#F3F6FF]">
          <span className="font-medium text-[#42D9FF]">Filter AI diterapkan:</span>{' '}
          {lastSummary.explanation}{' '}
          <span className="font-mono text-[11px] text-[#9BAAC4]">
            ({lastSummary.providerUsed} · {lastSummary.modelUsed})
          </span>
        </p>
      ) : null}
    </div>
  );
}
