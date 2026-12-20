import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Database,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type {
  ExoplanetApiResponse,
  ExoplanetFilters,
  ExoplanetRecord,
  ExoplanetSummaryStats,
} from '../types/exoplanet';
import { filterExoplanets } from '../services/exoplanetService';
import { formatDateTimeId, formatNumber } from '../utils/format';
import { ExoplanetComparisonCharts } from '../components/charts/ExoplanetComparisonCharts';
import { AiSmartFilterBar } from '../components/exoplanet/AiSmartFilterBar';
import { AiInsightPanel } from '../components/common/AiInsightPanel';

interface ExoplanetExplorerProps {
  data: ExoplanetApiResponse | null;
  stats: ExoplanetSummaryStats | null;
  isLoading: boolean;
  error: string | null;
  onRefreshLive: () => void;
  onLoadSample: () => void;
}

const DEFAULT_FILTERS: ExoplanetFilters = {
  search: '',
  method: 'all',
  yearMin: '',
  yearMax: '',
  radiusCategory: 'all',
  periodMax: '',
  tempCategory: 'all',
};

const MAX_COMPARE = 3;

export function ExoplanetExplorer({
  data,
  stats,
  isLoading,
  error,
  onRefreshLive,
  onLoadSample,
}: ExoplanetExplorerProps) {
  const [filters, setFilters] = useState<ExoplanetFilters>(DEFAULT_FILTERS);
  const [selectedPlanet, setSelectedPlanet] = useState<ExoplanetRecord | null>(null);
  const [compareNames, setCompareNames] = useState<string[]>([]);
  const [compareWarning, setCompareWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPlanet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPlanet(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPlanet]);

  const filteredRecords = useMemo(() => {
    if (!data) return [];
    return filterExoplanets(data.records, filters);
  }, [data, filters]);

  const comparedPlanets = useMemo(() => {
    if (!data) return [];
    return compareNames
      .map((name) => data.records.find((r) => r.pl_name === name))
      .filter((r): r is ExoplanetRecord => Boolean(r));
  }, [data, compareNames]);

  const toggleCompare = (planetName: string) => {
    setCompareWarning(null);
    setCompareNames((prev) => {
      if (prev.includes(planetName)) {
        return prev.filter((n) => n !== planetName);
      }
      if (prev.length >= MAX_COMPARE) {
        setCompareWarning(`Maksimal ${MAX_COMPARE} eksoplanet dapat dibandingkan sekaligus.`);
        return prev;
      }
      return [...prev, planetName];
    });
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const isSample = data?.source === 'sample_demo';

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F3F6FF] sm:text-3xl">
            Penjelajah Eksoplanet
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#9BAAC4]">
            Eksplorasi rekaman eksoplanet dari NASA Exoplanet Archive (maksimal 100 rekaman
            terbaru per permintaan) beserta filter ilmiah, detail parameter, dan perbandingan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRefreshLive}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-[rgba(148,179,255,0.22)] bg-[#111C32] px-4 py-2 text-xs font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Segarkan Data NASA
          </button>
          <a
            href="https://exoplanetarchive.ipac.caltech.edu/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(148,179,255,0.14)] bg-[#0D1426] px-3.5 py-2 text-xs text-[#9BAAC4] hover:text-[#42D9FF] transition-colors whitespace-nowrap"
          >
            Sumber NASA
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Source attribution bar */}
      {data ? (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            isSample
              ? 'border-amber-400/35 bg-amber-500/10 text-amber-100'
              : 'border-[rgba(66,217,255,0.24)] bg-[#42D9FF]/8 text-[#F3F6FF]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {isSample ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            ) : (
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#42D9FF]" aria-hidden="true" />
            )}
            <div>
              <span className="font-semibold">{data.sourceLabel}</span>
              <span className="mx-2 text-[#9BAAC4]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{data.count} rekaman</span>
              <span className="mx-2 text-[#9BAAC4]" aria-hidden="true">
                ·
              </span>
              <span>Diambil {formatDateTimeId(data.fetchedAt)}</span>
              {data.cached ? (
                <>
                  <span className="mx-2 text-[#9BAAC4]" aria-hidden="true">
                    ·
                  </span>
                  <span>Cache server</span>
                </>
              ) : null}
              {data.note ? <p className="mt-1 text-amber-100/90">{data.note}</p> : null}
            </div>
          </div>
          {isSample ? (
            <button
              type="button"
              onClick={onRefreshLive}
              className="rounded-lg bg-amber-300/20 px-3 py-1.5 text-xs font-medium text-amber-100 hover:bg-amber-300/30 whitespace-nowrap"
            >
              Coba API Langsung
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Error State with explicit sample option */}
      {error && !isLoading && !data ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
            <div className="space-y-3">
              <div>
                <h2 className="font-semibold text-rose-100">
                  Tidak dapat memuat data dari NASA Exoplanet Archive
                </h2>
                <p className="mt-1 text-rose-100/85">{error}</p>
              </div>
              <p className="text-xs text-[#9BAAC4]">
                ASTRA tidak mencampur data palsu ke dalam hasil API langsung. Anda dapat mencoba
                ulang koneksi ke server NASA TAP, atau memuat dataset sampel berlabel khusus untuk
                demonstrasi fitur pencarian dan perbandingan.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onRefreshLive}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#42D9FF] px-4 py-2 text-xs font-semibold text-[#070B18] hover:bg-[#6BE3FF]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Coba Lagi
                </button>
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/15 px-4 py-2 text-xs font-medium text-amber-100 hover:bg-amber-500/25"
                >
                  Muat Dataset Sampel Demonstrasi
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Loading State */}
      {isLoading ? (
        <div className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] px-6 py-14 text-center">
          <RefreshCw
            className="mx-auto h-6 w-6 animate-spin text-[#42D9FF]"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-medium text-[#F3F6FF]">
            Memuat data eksoplanet dari server...
          </p>
          <p className="mt-1 text-xs text-[#9BAAC4]">
            Menjalankan kueri ADQL ke NASA Exoplanet Archive TAP API.
          </p>
        </div>
      ) : null}

      {/* Main explorer UI when data loaded */}
      {!isLoading && data ? (
        <>
          {/* Filter controls */}
          <section
            aria-label="Pencarian dan filter eksoplanet"
            className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-5"
          >
            <AiSmartFilterBar
              availableMethods={stats?.discoveryMethods ?? []}
              onApplyFilters={(nextFilters) => setFilters(nextFilters)}
            />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label
                  htmlFor="exo-search"
                  className="mb-1.5 block text-xs font-medium text-[#9BAAC4]"
                >
                  Cari Planet atau Bintang Induk
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BAAC4]"
                    aria-hidden="true"
                  />
                  <input
                    id="exo-search"
                    type="search"
                    value={filters.search}
                    onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                    placeholder="Contoh: TRAPPIST, Kepler, HD 209458..."
                    className="w-full rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] py-2 pl-9 pr-3 text-sm text-[#F3F6FF] placeholder:text-[#9BAAC4]/60 focus:border-[#42D9FF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="exo-method"
                  className="mb-1.5 block text-xs font-medium text-[#9BAAC4]"
                >
                  Metode Penemuan
                </label>
                <select
                  id="exo-method"
                  value={filters.method}
                  onChange={(e) => setFilters((f) => ({ ...f, method: e.target.value }))}
                  className="w-full rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-3 py-2 text-sm text-[#F3F6FF] focus:border-[#42D9FF] focus:outline-none"
                >
                  <option value="all">Semua metode</option>
                  {(stats?.discoveryMethods ?? []).map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="exo-radius"
                  className="mb-1.5 block text-xs font-medium text-[#9BAAC4]"
                >
                  Radius Planet
                </label>
                <select
                  id="exo-radius"
                  value={filters.radiusCategory}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      radiusCategory: e.target.value as ExoplanetFilters['radiusCategory'],
                    }))
                  }
                  className="w-full rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-3 py-2 text-sm text-[#F3F6FF] focus:border-[#42D9FF] focus:outline-none"
                >
                  <option value="all">Semua ukuran</option>
                  <option value="terrestrial">≤ 1,25 R⊕ (Batuan)</option>
                  <option value="super_earth">1,25–2,5 R⊕ (Bumi-Super)</option>
                  <option value="neptune">2,5–6,0 R⊕ (Sub-Neptunus)</option>
                  <option value="jupiter">&gt; 6,0 R⊕ (Raksasa Gas)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="exo-temp"
                  className="mb-1.5 block text-xs font-medium text-[#9BAAC4]"
                >
                  Suhu Kesetimbangan
                </label>
                <select
                  id="exo-temp"
                  value={filters.tempCategory}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      tempCategory: e.target.value as ExoplanetFilters['tempCategory'],
                    }))
                  }
                  className="w-full rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-3 py-2 text-sm text-[#F3F6FF] focus:border-[#42D9FF] focus:outline-none"
                >
                  <option value="all">Semua suhu</option>
                  <option value="cold">Dingin (&lt; 200 K)</option>
                  <option value="temperate">Sedang (200–350 K)</option>
                  <option value="hot">Panas (&gt; 350 K)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="exo-period"
                  className="mb-1.5 block text-xs font-medium text-[#9BAAC4]"
                >
                  Maks. Periode (hari)
                </label>
                <input
                  id="exo-period"
                  type="number"
                  min={0}
                  step="any"
                  value={filters.periodMax}
                  onChange={(e) => setFilters((f) => ({ ...f, periodMax: e.target.value }))}
                  placeholder="Tanpa batas"
                  className="w-full rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-3 py-2 font-mono text-sm text-[#F3F6FF] placeholder:font-sans placeholder:text-[#9BAAC4]/60 focus:border-[#42D9FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(148,179,255,0.1)] pt-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="exo-year-min" className="text-[#9BAAC4]">
                    Tahun:
                  </label>
                  <input
                    id="exo-year-min"
                    type="number"
                    placeholder="Dari"
                    value={filters.yearMin}
                    onChange={(e) => setFilters((f) => ({ ...f, yearMin: e.target.value }))}
                    className="w-20 rounded border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-2 py-1 font-mono text-xs text-[#F3F6FF] placeholder:font-sans"
                  />
                  <span className="text-[#9BAAC4]">–</span>
                  <input
                    id="exo-year-max"
                    type="number"
                    placeholder="Hingga"
                    value={filters.yearMax}
                    onChange={(e) => setFilters((f) => ({ ...f, yearMax: e.target.value }))}
                    className="w-20 rounded border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-2 py-1 font-mono text-xs text-[#F3F6FF] placeholder:font-sans"
                  />
                </div>
                <span className="font-mono text-[#9BAAC4] tabular-nums">
                  Menampilkan {filteredRecords.length} dari {data.records.length} planet
                </span>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#42D9FF] hover:text-[#6BE3FF]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Filter
              </button>
            </div>
          </section>

          {compareWarning ? (
            <div className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-100">
              {compareWarning}
            </div>
          ) : null}

          {/* Comparison charts panel */}
          {comparedPlanets.length > 0 ? (
            <ExoplanetComparisonCharts
              planets={comparedPlanets}
              onRemove={(name) => toggleCompare(name)}
            />
          ) : (
            <p className="text-xs text-[#9BAAC4]">
              Centang hingga 3 eksoplanet pada tabel di bawah untuk menampilkan grafik perbandingan
              parameter.
            </p>
          )}

          {/* Exoplanet Database Table */}
          <section
            aria-label="Tabel database eksoplanet"
            className="overflow-hidden rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32]"
          >
            {filteredRecords.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-[#F3F6FF]">
                  Tidak ada eksoplanet yang cocok dengan filter saat ini.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 text-xs font-medium text-[#42D9FF] hover:underline"
                >
                  Hapus semua filter
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto astra-scroll">
                <table className="w-full min-w-[920px] text-left text-xs">
                  <thead className="border-b border-[rgba(148,179,255,0.14)] bg-[#0D1426] text-[#9BAAC4]">
                    <tr>
                      <th className="py-3 pl-4 pr-2 font-medium w-10">Banding</th>
                      <th className="py-3 px-3 font-medium">Nama Planet</th>
                      <th className="py-3 px-3 font-medium">Bintang Induk</th>
                      <th className="py-3 px-3 font-medium text-right">Radius (R⊕)</th>
                      <th className="py-3 px-3 font-medium text-right">Massa (M⊕)</th>
                      <th className="py-3 px-3 font-medium text-right">Periode (hari)</th>
                      <th className="py-3 px-3 font-medium text-right">Jarak (pc)</th>
                      <th className="py-3 px-3 font-medium text-right">Suhu (K)</th>
                      <th className="py-3 px-3 font-medium">Metode</th>
                      <th className="py-3 pl-3 pr-4 font-medium text-right">Tahun</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(148,179,255,0.08)]">
                    {filteredRecords.map((planet) => {
                      const isCompared = compareNames.includes(planet.pl_name);
                      const isSelected = selectedPlanet?.pl_name === planet.pl_name;
                      return (
                        <tr
                          key={planet.pl_name}
                          className={`transition-colors ${
                            isSelected ? 'bg-[#42D9FF]/10' : 'hover:bg-[#0D1426]/65'
                          }`}
                        >
                          <td className="py-2.5 pl-4 pr-2">
                            <input
                              type="checkbox"
                              checked={isCompared}
                              onChange={() => toggleCompare(planet.pl_name)}
                              aria-label={`Pilih ${planet.pl_name} untuk perbandingan`}
                              className="h-4 w-4 rounded border-[rgba(148,179,255,0.3)] bg-[#070B18] accent-[#42D9FF] cursor-pointer"
                            />
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#F3F6FF] whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedPlanet(planet)}
                              className="text-left text-[#42D9FF] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D9FF] rounded"
                            >
                              {planet.pl_name}
                            </button>
                          </td>
                          <td className="py-2.5 px-3 text-[#9BAAC4] whitespace-nowrap">
                            {planet.hostname}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F3F6FF] whitespace-nowrap">
                            {formatNumber(planet.pl_rade, 2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F3F6FF] whitespace-nowrap">
                            {formatNumber(planet.pl_bmasse, 2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F3F6FF] whitespace-nowrap">
                            {formatNumber(planet.pl_orbper, 2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F3F6FF] whitespace-nowrap">
                            {formatNumber(planet.sy_dist, 2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F3F6FF] whitespace-nowrap">
                            {formatNumber(planet.pl_eqt, 0)}
                          </td>
                          <td className="py-2.5 px-3 text-[#9BAAC4] whitespace-nowrap">
                            {planet.discoverymethod ?? 'Tidak tersedia'}
                          </td>
                          <td className="py-2.5 pl-3 pr-4 text-right font-mono tabular-nums text-[#9BAAC4] whitespace-nowrap">
                            {planet.disc_year ?? 'Tidak tersedia'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}

      {/* Planet Detail Panel (Modal) */}
      {selectedPlanet ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="planet-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B18]/80 p-4"
          onClick={() => setSelectedPlanet(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto astra-scroll rounded-xl border border-[rgba(148,179,255,0.25)] bg-[#0D1426] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(148,179,255,0.14)] pb-4">
              <div>
                <p className="text-xs text-[#9BAAC4]">
                  {isSample ? 'Dataset Sampel Demonstrasi' : 'NASA Exoplanet Archive'} ·{' '}
                  {selectedPlanet.discoverymethod ?? 'Metode tidak tersedia'} ·{' '}
                  {selectedPlanet.disc_year ?? 'Tahun tidak tersedia'}
                </p>
                <h2 id="planet-detail-title" className="mt-1 text-2xl font-bold text-[#F3F6FF]">
                  {selectedPlanet.pl_name}
                </h2>
                <p className="text-sm text-[#42D9FF]">Bintang induk: {selectedPlanet.hostname}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup panel detail planet"
                onClick={() => setSelectedPlanet(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(148,179,255,0.18)] bg-[#111C32] text-[#9BAAC4] hover:text-[#F3F6FF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                {
                  label: 'Radius Planet (pl_rade)',
                  value:
                    selectedPlanet.pl_rade !== null
                      ? `${formatNumber(selectedPlanet.pl_rade, 3)} R⊕`
                      : 'Tidak tersedia',
                  desc: 'Perbandingan jari-jari planet terhadap jari-jari Bumi (~6.371 km).',
                },
                {
                  label: 'Massa Planet (pl_bmasse)',
                  value:
                    selectedPlanet.pl_bmasse !== null
                      ? `${formatNumber(selectedPlanet.pl_bmasse, 3)} M⊕`
                      : 'Tidak tersedia',
                  desc: 'Perbandingan massa planet terhadap massa Bumi (~5,97 × 10²⁴ kg).',
                },
                {
                  label: 'Periode Orbit (pl_orbper)',
                  value:
                    selectedPlanet.pl_orbper !== null
                      ? `${formatNumber(selectedPlanet.pl_orbper, 3)} hari`
                      : 'Tidak tersedia',
                  desc: 'Waktu yang diperlukan planet untuk satu kali mengelilingi bintang induknya.',
                },
                {
                  label: 'Jarak dari Bumi (sy_dist)',
                  value:
                    selectedPlanet.sy_dist !== null
                      ? `${formatNumber(selectedPlanet.sy_dist, 2)} parsec`
                      : 'Tidak tersedia',
                  desc: '1 parsec setara dengan sekitar 3,26 tahun cahaya.',
                },
                {
                  label: 'Suhu Kesetimbangan (pl_eqt)',
                  value:
                    selectedPlanet.pl_eqt !== null
                      ? `${formatNumber(selectedPlanet.pl_eqt, 0)} K`
                      : 'Tidak tersedia',
                  desc: 'Perkiraan suhu radiatif tanpa memperhitungkan efek rumah kaca atmosfer.',
                },
                {
                  label: 'Metode Penemuan',
                  value: selectedPlanet.discoverymethod ?? 'Tidak tersedia',
                  desc: 'Teknik observasi astronomi yang pertama kali mengonfirmasi keberadaan planet ini.',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-[rgba(148,179,255,0.12)] bg-[#111C32] p-3.5"
                >
                  <div className="text-xs text-[#9BAAC4]">{item.label}</div>
                  <div className="mt-1 font-mono text-base font-semibold text-[#F3F6FF] tabular-nums">
                    {item.value}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#9BAAC4]">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <AiInsightPanel
                mode="exoplanet_detail"
                title="Ringkasan & Interpretasi AI"
                description="Menganalisis karakteristik eksoplanet ini hanya dari parameter NASA yang tersedia."
                actionLabel="Ringkas dengan AI"
                accent="cyan"
                testId="ai-exoplanet-detail-panel"
                contextKey={selectedPlanet.pl_name}
                context={{
                  sourceLabel: data?.sourceLabel ?? 'NASA Exoplanet Archive',
                  pl_name: selectedPlanet.pl_name,
                  hostname: selectedPlanet.hostname,
                  pl_rade: selectedPlanet.pl_rade,
                  pl_bmasse: selectedPlanet.pl_bmasse,
                  pl_orbper: selectedPlanet.pl_orbper,
                  sy_dist: selectedPlanet.sy_dist,
                  pl_eqt: selectedPlanet.pl_eqt,
                  discoverymethod: selectedPlanet.discoverymethod,
                  disc_year: selectedPlanet.disc_year,
                }}
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(148,179,255,0.14)] pt-4">
              <button
                type="button"
                onClick={() => toggleCompare(selectedPlanet.pl_name)}
                className="rounded-lg bg-[#42D9FF] px-4 py-2 text-xs font-semibold text-[#070B18] hover:bg-[#6BE3FF]"
              >
                {compareNames.includes(selectedPlanet.pl_name)
                  ? 'Hapus dari Perbandingan'
                  : 'Tambahkan ke Perbandingan'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlanet(null)}
                className="rounded-lg border border-[rgba(148,179,255,0.2)] px-4 py-2 text-xs font-medium text-[#F3F6FF] hover:bg-[#111C32]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
