import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import {
  SCIENCE_ARTICLES,
  SCIENCE_CATEGORIES,
  type ScienceArticle,
  type ScienceCategory,
} from '../data/scienceLibrary';
import type { ModuleId } from '../types/simulation';
import { AiInsightPanel } from '../components/common/AiInsightPanel';

interface ScienceLibraryProps {
  onNavigateModule: (module: ModuleId) => void;
}

export function ScienceLibrary({ onNavigateModule }: ScienceLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ScienceCategory>('Semua');
  const [search, setSearch] = useState('');
  const [activeArticle, setActiveArticle] = useState<ScienceArticle>(SCIENCE_ARTICLES[6]); // Fotometri Transit default

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SCIENCE_ARTICLES.filter((article) => {
      if (selectedCategory !== 'Semua' && article.category !== selectedCategory) return false;
      if (q) {
        return (
          article.title.toLowerCase().includes(q) ||
          article.simpleExplanation.toLowerCase().includes(q) ||
          article.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, search]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#F3F6FF] sm:text-3xl">Pustaka Sains</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#9BAAC4]">
          Referensi konseptual dan matematis yang mendasari setiap simulasi dan analisis data di
          ASTRA.
        </p>
      </header>

      {/* Filter & search controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-4">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Kategori pustaka">
          {(['Semua', ...SCIENCE_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#42D9FF] text-[#070B18]'
                    : 'bg-[#111C32] text-[#9BAAC4] hover:text-[#F3F6FF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BAAC4]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cari konsep sains"
            placeholder="Cari konsep..."
            className="w-full rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] py-1.5 pl-9 pr-3 text-xs text-[#F3F6FF] placeholder:text-[#9BAAC4]/60 focus:border-[#42D9FF] focus:outline-none"
          />
        </div>
      </div>

      {/* Split reading layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Article list */}
        <div className="space-y-2.5 lg:col-span-5">
          {filteredArticles.length === 0 ? (
            <div className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] p-6 text-center text-xs text-[#9BAAC4]">
              Tidak ada artikel yang cocok dengan pencarian Anda.
            </div>
          ) : (
            filteredArticles.map((article) => {
              const isSelected = activeArticle.id === article.id;
              return (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#42D9FF]/50 bg-[#42D9FF]/10'
                      : 'border-[rgba(148,179,255,0.14)] bg-[#111C32] hover:border-[rgba(148,179,255,0.32)]'
                  }`}
                >
                  <div className="text-[11px] font-medium text-[#9BAAC4]">{article.category}</div>
                  <div className="mt-1 text-sm font-semibold text-[#F3F6FF]">{article.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9BAAC4]">
                    {article.simpleExplanation}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Active article detail view */}
        <article
          className="rounded-xl border border-[rgba(148,179,255,0.16)] bg-[#0D1426] p-6 sm:p-7 lg:col-span-7 h-fit lg:sticky lg:top-6"
          data-testid="science-article-detail"
        >
          <div className="flex items-center gap-2 text-xs text-[#42D9FF]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{activeArticle.category}</span>
          </div>

          <h2 className="mt-2 text-2xl font-bold text-[#F3F6FF]">{activeArticle.title}</h2>

          <div className="mt-5 space-y-5">
            <section>
              <h3 className="text-xs font-semibold tracking-wide text-[#9BAAC4]">
                Penjelasan Sederhana
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#F3F6FF]">
                {activeArticle.simpleExplanation}
              </p>
            </section>

            <section>
              <h3 className="text-xs font-semibold tracking-wide text-[#9BAAC4]">
                Penjelasan Ilmiah
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#9BAAC4]">
                {activeArticle.scientificExplanation}
              </p>
            </section>

            <section>
              <h3 className="text-xs font-semibold tracking-wide text-[#9BAAC4]">
                Persamaan Matematis
              </h3>
              <div className="mt-2 rounded-lg border border-[rgba(148,179,255,0.18)] bg-[#111C32] px-4 py-3 font-mono text-base font-medium text-[#42D9FF] overflow-x-auto">
                {activeArticle.formula}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold tracking-wide text-[#9BAAC4]">
                Definisi Variabel
              </h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(148,179,255,0.12)] text-[#9BAAC4]">
                      <th className="py-1.5 pr-3 font-medium">Simbol</th>
                      <th className="py-1.5 px-3 font-medium">Arti</th>
                      <th className="py-1.5 pl-3 font-medium text-right">Satuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(148,179,255,0.08)]">
                    {activeArticle.variables.map((v) => (
                      <tr key={v.symbol}>
                        <td className="py-2 pr-3 font-mono font-medium text-[#42D9FF] whitespace-nowrap">
                          {v.symbol}
                        </td>
                        <td className="py-2 px-3 text-[#F3F6FF]">{v.meaning}</td>
                        <td className="py-2 pl-3 text-right font-mono text-[#9BAAC4] whitespace-nowrap">
                          {v.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold tracking-wide text-[#9BAAC4]">Contoh Praktis</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#9BAAC4]">
                {activeArticle.example}
              </p>
            </section>

            <AiInsightPanel
              mode="library_explain"
              title="Sederhanakan dengan AI"
              description="Dapatkan penjelasan ulang dan analogi sesuai tingkat pemahaman pilihan Anda."
              actionLabel="Jelaskan Ulang"
              showLevelSelector
              accent="cyan"
              testId="ai-library-panel"
              contextKey={activeArticle.id}
              questionPlaceholder="Contoh: Berikan analogi sehari-hari untuk rumus di atas..."
              context={{
                title: activeArticle.title,
                category: activeArticle.category,
                formula: activeArticle.formula,
                simpleExplanation: activeArticle.simpleExplanation,
                scientificExplanation: activeArticle.scientificExplanation,
              }}
            />

            <div className="border-t border-[rgba(148,179,255,0.12)] pt-4">
              <button
                type="button"
                onClick={() => onNavigateModule(activeArticle.relatedModule)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#42D9FF] px-4 py-2.5 text-xs font-semibold text-[#070B18] hover:bg-[#6BE3FF] transition-colors"
              >
                Buka Modul Terkait: {activeArticle.relatedModuleLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
