import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Orbit,
  Radio,
  RefreshCw,
  Sun,
} from 'lucide-react';
import type { ExoplanetApiResponse, ExoplanetSummaryStats } from '../types/exoplanet';
import type { ModuleId } from '../types/simulation';
import { FEATURED_CONCEPTS } from '../data/scienceLibrary';
import { HeroOrbitalScene } from '../components/simulations/HeroOrbitalScene';
import { LiveSolarSystemTable } from '../components/solar/LiveSolarSystemTable';
import { StatCard } from '../components/common/StatCard';
import { formatDateTimeId } from '../utils/format';
import { getLiveSolarSystem } from '../services/solarSystemService';
import type { SolarSystemLiveResponse } from '../types/solarSystem';

interface OverviewProps {
  onNavigate: (module: ModuleId) => void;
  exoplanetData: ExoplanetApiResponse | null;
  stats: ExoplanetSummaryStats | null;
  isLoadingData: boolean;
  dataError: string | null;
  onRetryData: () => void;
}

const MODULES = [
  {
    id: 'exoplanets' as ModuleId,
    title: 'Penjelajah Eksoplanet',
    concept: 'Basis Data NASA TAP',
    description:
      'Telusuri katalog eksoplanet nyata, saring berdasarkan metode penemuan maupun suhu, dan bandingkan hingga tiga planet.',
    icon: Compass,
    accent: 'text-[#42D9FF]',
  },
  {
    id: 'transit' as ModuleId,
    title: 'Lab Transit',
    concept: 'Fotometri Transit',
    description:
      'Simulasikan perlintasan planet di depan bintang dan amati kurva cahaya yang dihitung langsung dari luas irisan cakram.',
    icon: Sun,
    accent: 'text-[#42D9FF]',
  },
  {
    id: 'gravity' as ModuleId,
    title: 'Lab Gravitasi',
    concept: 'Mekanika Orbit Newtonian',
    description:
      'Atur massa bintang pusat dan radius orbit untuk mengamati perubahan kecepatan orbit, percepatan gravitasi, dan periode Kepler.',
    icon: Orbit,
    accent: 'text-[#9177FF]',
  },
  {
    id: 'spectrum' as ModuleId,
    title: 'Spektrum Bintang',
    concept: 'Radiasi Benda Hitam Planck',
    description:
      'Ubah suhu fotosfer bintang dari 2.500 K hingga 12.000 K dan pelajari pergeseran puncak gelombang menurut Hukum Wien.',
    icon: Radio,
    accent: 'text-[#6BAEFF]',
  },
];

export function Overview({
  onNavigate,
  exoplanetData,
  stats,
  isLoadingData,
  dataError,
  onRetryData,
}: OverviewProps) {
  const [conceptIndex, setConceptIndex] = useState(0);
  const [liveSolar, setLiveSolar] = useState<SolarSystemLiveResponse | null>(null);
  const [isLoadingSolar, setIsLoadingSolar] = useState(true);
  const [solarError, setSolarError] = useState<string | null>(null);
  const concept = FEATURED_CONCEPTS[conceptIndex];

  const loadLiveSolar = useCallback(async (forceRefresh = false) => {
    setIsLoadingSolar(true);
    setSolarError(null);
    try {
      const res = await getLiveSolarSystem(forceRefresh);
      setLiveSolar(res);
    } catch (err) {
      setSolarError(
        err instanceof Error ? err.message : 'Gagal menghubungi NASA JPL Horizons API.'
      );
    } finally {
      setIsLoadingSolar(false);
    }
  }, []);

  useEffect(() => {
    void loadLiveSolar(false);
  }, [loadLiveSolar]);

  const handlePrevConcept = () => {
    setConceptIndex((prev) => (prev - 1 + FEATURED_CONCEPTS.length) % FEATURED_CONCEPTS.length);
  };

  const handleNextConcept = () => {
    setConceptIndex((prev) => (prev + 1) % FEATURED_CONCEPTS.length);
  };

  const isSample = exoplanetData?.source === 'sample_demo';

  return (
    <div className="space-y-10">
      {/* Hero Section: Asymmetric 2-column split with live 3D orbital observatory */}
      <section className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-center rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-6 sm:p-8 lg:col-span-5">
          <p className="text-xs font-medium tracking-wide text-[#42D9FF]">
            ASTRA · Advanced Space Theory &amp; Research Application
          </p>
          <h1
            className="mt-3 text-3xl font-bold leading-tight tracking-tight text-[#F3F6FF] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Jelajahi Fisika Alam Semesta
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#9BAAC4] sm:text-[15px]">
            Platform sains interaktif untuk mempelajari fenomena astrofisika melalui model
            komputasi, dataset astronomi nyata dari NASA, dan visualisasi ilmiah langsung.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('exoplanets')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#42D9FF] px-5 py-2.5 text-sm font-semibold text-[#070B18] transition-colors hover:bg-[#6BE3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D9FF] whitespace-nowrap"
            >
              Jelajahi Eksoplanet
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('transit')}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgba(148,179,255,0.24)] bg-[#111C32] px-5 py-2.5 text-sm font-medium text-[#F3F6FF] transition-colors hover:border-[#42D9FF]/50 whitespace-nowrap"
            >
              Buka Lab Transit
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 min-h-[420px]">
          <HeroOrbitalScene liveData={liveSolar} isLoadingLive={isLoadingSolar} />
        </div>
      </section>

      <LiveSolarSystemTable
        data={liveSolar}
        isLoading={isLoadingSolar}
        error={solarError}
        onRefresh={() => void loadLiveSolar(true)}
      />

      {/* Astronomical Data Overview (Strict real data / unavailable state) */}
      <section aria-labelledby="stats-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="stats-heading" className="text-xl font-semibold text-[#F3F6FF]">
              Ringkasan Data Astronomi
            </h2>
            <p className="mt-0.5 text-xs text-[#9BAAC4]">
              {isLoadingData
                ? 'Menghubungi NASA Exoplanet Archive...'
                : exoplanetData
                ? `${exoplanetData.sourceLabel} · Diambil ${formatDateTimeId(exoplanetData.fetchedAt)}`
                : 'Data langsung NASA Exoplanet Archive belum tersedia saat ini.'}
            </p>
          </div>

          {!isLoadingData ? (
            <button
              type="button"
              onClick={onRetryData}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-3.5 py-2 text-xs font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Muat Ulang Data NASA
            </button>
          ) : null}
        </div>

        {isSample ? (
          <div className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            Catatan: Statistik di bawah ini berasal dari <strong>dataset sampel demonstrasi</strong>{' '}
            dan bukan respons langsung NASA TAP API.
          </div>
        ) : null}

        {dataError && !exoplanetData ? (
          <div className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] px-5 py-4 text-sm text-[#9BAAC4]">
            Statistik eksoplanet tidak tersedia karena layanan NASA Exoplanet Archive belum dapat
            dijangkau ({dataError}). Buka{' '}
            <button
              type="button"
              onClick={() => onNavigate('exoplanets')}
              className="text-[#42D9FF] underline underline-offset-2 hover:text-[#6BE3FF]"
            >
              Penjelajah Eksoplanet
            </button>{' '}
            untuk mencoba ulang atau memuat dataset sampel berlabel.
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            testId="stat-total-records"
            label="Rekaman Eksoplanet Dimuat"
            value={isLoadingData ? '...' : stats ? String(stats.totalRecords) : '—'}
            unit={stats ? 'planet' : undefined}
            caption={
              stats
                ? 'Jumlah rekaman yang dikembalikan dataset aktif'
                : 'Belum ada data aktif'
            }
            accent="cyan"
          />
          <StatCard
            testId="stat-latest-year"
            label="Tahun Penemuan Terbaru"
            value={
              isLoadingData
                ? '...'
                : stats?.latestDiscoveryYear !== null && stats?.latestDiscoveryYear !== undefined
                ? String(stats.latestDiscoveryYear)
                : '—'
            }
            caption="Tahun terbaru pada dataset yang sedang dimuat"
            accent="violet"
          />
          <StatCard
            testId="stat-discovery-methods"
            label="Metode Penemuan"
            value={isLoadingData ? '...' : stats ? String(stats.discoveryMethodsCount) : '—'}
            unit={stats ? 'metode' : undefined}
            caption={
              stats
                ? stats.discoveryMethods.slice(0, 2).join(', ') +
                  (stats.discoveryMethodsCount > 2 ? ', dll.' : '')
                : 'Belum ada data aktif'
            }
            accent="blue"
          />
          <StatCard
            testId="stat-valid-radius"
            label="Rekaman Radius Valid"
            value={isLoadingData ? '...' : stats ? String(stats.validRadiusCount) : '—'}
            unit={stats ? 'rekaman' : undefined}
            caption={
              stats
                ? `Dari ${stats.totalRecords} eksoplanet dengan nilai pl_rade`
                : 'Belum ada data aktif'
            }
            accent="neutral"
          />
        </div>
      </section>

      {/* Scientific Modules Grid */}
      <section aria-labelledby="modules-heading" className="space-y-4">
        <div>
          <h2 id="modules-heading" className="text-xl font-semibold text-[#F3F6FF]">
            Modul Ilmiah Interaktif
          </h2>
          <p className="mt-0.5 text-sm text-[#9BAAC4]">
            Pilih laboratorium atau penjelajah data untuk memulai eksperimen fisika.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <article
                key={mod.id}
                className="flex flex-col justify-between rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] p-6 transition-colors hover:border-[rgba(66,217,255,0.35)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(148,179,255,0.16)] bg-[#0D1426]">
                      <Icon className={`h-5 w-5 ${mod.accent}`} aria-hidden="true" />
                    </span>
                    <span className="text-xs text-[#9BAAC4]">{mod.concept}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#F3F6FF]">{mod.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9BAAC4]">{mod.description}</p>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => onNavigate(mod.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#42D9FF] hover:text-[#6BE3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D9FF] rounded"
                  >
                    Eksplorasi {mod.title}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Featured Science Concept */}
      <section
        aria-labelledby="featured-concept-heading"
        className="grid overflow-hidden rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] md:grid-cols-12"
      >
        <div className="relative min-h-[200px] md:col-span-5 bg-[#091022]">
          <img
            src="/src/assets/images/astra_exoplanet_transit_1797743584079.jpg"
            alt="Ilustrasi ilmiah eksoplanet melintas di depan tepi bintang"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#0D1426]/90 hidden md:block"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1426] to-transparent md:hidden"
            aria-hidden="true"
          />
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#9177FF]">Konsep Sains Pilihan</span>
              <span className="font-mono text-xs text-[#9BAAC4] tabular-nums">
                {conceptIndex + 1} / {FEATURED_CONCEPTS.length}
              </span>
            </div>

            <h2
              id="featured-concept-heading"
              className="mt-2 text-2xl font-semibold text-[#F3F6FF]"
            >
              {concept.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9BAAC4]">{concept.summary}</p>
            <div className="mt-4 inline-block rounded-lg border border-[rgba(148,179,255,0.16)] bg-[#111C32] px-4 py-2 font-mono text-sm text-[#42D9FF]">
              {concept.formula}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(148,179,255,0.12)] pt-4">
            <button
              type="button"
              onClick={() => onNavigate(concept.module)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#42D9FF] hover:text-[#6BE3FF]"
            >
              {concept.moduleLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevConcept}
                aria-label="Konsep sebelumnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextConcept}
                aria-label="Konsep berikutnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
