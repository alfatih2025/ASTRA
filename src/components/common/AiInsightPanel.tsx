import { useEffect, useState, type ReactElement } from 'react';
import { AlertTriangle, Loader2, Send, Sparkles } from 'lucide-react';
import { useAiStatus } from '../../hooks/useAiStatus';
import { requestAiExplanation } from '../../services/aiService';
import type {
  AiExplainMode,
  AiExplainResponse,
  AiProviderChoice,
  AudienceLevel,
} from '../../types/ai';

interface AiInsightPanelProps {
  mode: AiExplainMode;
  title: string;
  description: string;
  actionLabel: string;
  context: Record<string, unknown>;
  contextKey: string;
  allowQuestion?: boolean;
  questionPlaceholder?: string;
  showLevelSelector?: boolean;
  accent?: 'cyan' | 'violet';
  testId?: string;
}

const PROVIDER_LABELS: Record<AiProviderChoice, string> = {
  auto: 'Otomatis (Gratis)',
  gemini: 'Gemini Free',
  openrouter: 'OpenRouter Free',
};

const LEVEL_OPTIONS: Array<{ value: AudienceLevel; label: string }> = [
  { value: 'pelajar', label: 'Pelajar' },
  { value: 'umum', label: 'Umum' },
  { value: 'mahasiswa', label: 'Mahasiswa' },
];

function renderSafeInlineText(text: string): Array<string | ReactElement> {
  const parts: Array<string | ReactElement> = [];
  const tokenRegex = /(\*\*[^*\n]+\*\*|`[^`\n]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[#F3F6FF]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded bg-[#0D1426] px-1 py-0.5 font-mono text-[11px] text-[#42D9FF]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      parts.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function AiInsightPanel({
  mode,
  title,
  description,
  actionLabel,
  context,
  contextKey,
  allowQuestion = true,
  questionPlaceholder = 'Ajukan pertanyaan lanjutan tentang data atau simulasi ini...',
  showLevelSelector = false,
  accent = 'violet',
  testId,
}: AiInsightPanelProps) {
  const { status, anyConfigured } = useAiStatus();
  const [provider, setProvider] = useState<AiProviderChoice>('auto');
  const [level, setLevel] = useState<AudienceLevel>('umum');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<AiExplainResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clear stale explanation when switching planet/article while keeping panel clean
  useEffect(() => {
    setResult(null);
    setError(null);
  }, [contextKey]);

  const handleAnalyze = async (customQuestion?: string) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await requestAiExplanation({
        mode,
        provider,
        level: showLevelSelector ? level : 'umum',
        question: customQuestion?.trim() || undefined,
        context,
      });
      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memperoleh penjelasan dari layanan AI.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const accentBorder =
    accent === 'cyan'
      ? 'border-[rgba(66,217,255,0.22)]'
      : 'border-[rgba(145,119,255,0.24)]';
  const accentText = accent === 'cyan' ? 'text-[#42D9FF]' : 'text-[#9177FF]';
  const accentBtn =
    accent === 'cyan'
      ? 'bg-[#42D9FF] text-[#070B18] hover:bg-[#6BE3FF]'
      : 'bg-[#9177FF] text-[#070B18] hover:bg-[#A692FF]';

  const paragraphs = result?.text
    ? result.text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <section
      data-testid={testId}
      aria-label={title}
      className={`rounded-xl border ${accentBorder} bg-[#0D1426] p-4 sm:p-5`}
    >
      <div className="space-y-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className={`h-4 w-4 shrink-0 ${accentText}`} aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#F3F6FF]">{title}</h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#9BAAC4]">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showLevelSelector ? (
            <select
              aria-label="Tingkat penjelasan AI"
              value={level}
              onChange={(e) => setLevel(e.target.value as AudienceLevel)}
              className="rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-2.5 py-1.5 text-xs text-[#F3F6FF] focus:border-[#42D9FF] focus:outline-none"
            >
              {LEVEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : null}

          <select
            aria-label="Pilih penyedia model AI gratis"
            value={provider}
            onChange={(e) => setProvider(e.target.value as AiProviderChoice)}
            className="rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-2.5 py-1.5 text-xs text-[#F3F6FF] focus:border-[#42D9FF] focus:outline-none"
          >
            {(Object.keys(PROVIDER_LABELS) as AiProviderChoice[]).map((key) => (
              <option key={key} value={key}>
                {PROVIDER_LABELS[key]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => handleAnalyze(question)}
            disabled={isSubmitting}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap sm:ml-auto ${accentBtn}`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Menganalisis...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {actionLabel}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subtle readiness hint without any API key input */}
      <div className="mt-2.5 text-[11px] text-[#9BAAC4]">
        <span>Penjelasan berbantuan AI · Terpisah dari data NASA &amp; perhitungan fisika</span>
        {status ? (
          <>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>
              {anyConfigured
                ? [
                    status.geminiConfigured ? `Gemini (${status.defaultModels.gemini})` : null,
                    status.openrouterConfigured
                      ? `OpenRouter (${status.defaultModels.openrouter})`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' & ')
                : 'Kunci API belum aktif di server (Settings > Secrets / Environment Variables Netlify)'}
            </span>
          </>
        ) : null}
      </div>

      {allowQuestion ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isSubmitting) {
              void handleAnalyze(question);
            }
          }}
          className="mt-3 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={question}
            maxLength={350}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={questionPlaceholder}
            aria-label="Pertanyaan untuk tutor AI"
            className="flex-1 rounded-lg border border-[rgba(148,179,255,0.18)] bg-[#111C32] px-3 py-2 text-xs text-[#F3F6FF] placeholder:text-[#9BAAC4]/60 focus:border-[#42D9FF] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting || !question.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(148,179,255,0.22)] bg-[#111C32] px-3.5 py-2 text-xs font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 disabled:opacity-45 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Tanya
          </button>
        </form>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-lg border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {result ? (
        <div className="mt-3 rounded-lg border border-[rgba(148,179,255,0.14)] bg-[#111C32] p-4">
          <div className="space-y-2.5 text-xs leading-relaxed text-[#F3F6FF]">
            {paragraphs.map((p, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {renderSafeInlineText(p)}
              </p>
            ))}
          </div>
          <div className="mt-3 border-t border-[rgba(148,179,255,0.1)] pt-2.5 font-mono text-[11px] text-[#9BAAC4]">
            {result.providerUsed === 'gemini' ? 'Google AI Studio' : 'OpenRouter Free'} ·{' '}
            {result.modelUsed}
          </div>
        </div>
      ) : null}
    </section>
  );
}
