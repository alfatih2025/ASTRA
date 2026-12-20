import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  calculateNormalizedFlux,
  calculateTransitMetrics,
  generateLightCurve,
  getTransitExplanation,
} from '../utils/physics/transitCalculations';
import { TransitCanvas } from '../components/simulations/TransitCanvas';
import { TransitLightCurveChart } from '../components/charts/TransitLightCurveChart';
import { ParameterSlider } from '../components/common/ParameterSlider';
import { StatCard } from '../components/common/StatCard';
import { InfoTooltip } from '../components/common/InfoTooltip';
import { AiInsightPanel } from '../components/common/AiInsightPanel';

const PHASE_MIN = -1.6;
const PHASE_MAX = 1.6;

export function TransitLab() {
  const [radiusRatio, setRadiusRatio] = useState(0.1);
  const [impactParameter, setImpactParameter] = useState(0.2);
  const [speed, setSpeed] = useState(1.0);
  const [phase, setPhase] = useState(-0.45);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lastChanged, setLastChanged] = useState<'radius' | 'impact' | 'speed' | undefined>();

  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) return;
    lastTimeRef.current = performance.now();
    let accum = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;
      accum += dt;

      if (accum >= 0.06) {
        const delta = accum;
        accum = 0;
        setPhase((prev) => {
          const next = prev + delta * 0.48 * speed;
          return next > PHASE_MAX ? PHASE_MIN : next;
        });
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, speed]);

  const metrics = useMemo(
    () => calculateTransitMetrics(radiusRatio, impactParameter),
    [radiusRatio, impactParameter]
  );

  const lightCurveData = useMemo(
    () => generateLightCurve(radiusRatio, impactParameter, 161, PHASE_MAX),
    [radiusRatio, impactParameter]
  );

  const currentFlux = useMemo(
    () => calculateNormalizedFlux(radiusRatio, impactParameter, phase).flux,
    [radiusRatio, impactParameter, phase]
  );

  const contextualNote = useMemo(
    () => getTransitExplanation(radiusRatio, impactParameter, lastChanged),
    [radiusRatio, impactParameter, lastChanged]
  );

  const handleReset = () => {
    setRadiusRatio(0.1);
    setImpactParameter(0.2);
    setSpeed(1.0);
    setPhase(-0.45);
    setIsPlaying(true);
    setLastChanged(undefined);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#F3F6FF] sm:text-3xl">Lab Transit</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#9BAAC4]">
          Simulasi fotometri transit eksoplanet berdasarkan perhitungan eksak luas irisan cakram
          bintang dan planet.
        </p>
      </header>

      {/* Main workspace: Controls left, Visual stage + Light curve right */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <section
          aria-label="Kontrol simulasi transit"
          className="space-y-6 rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-5 lg:col-span-4"
        >
          <div>
            <h2 className="text-base font-semibold text-[#F3F6FF]">Parameter Simulasi</h2>
            <p className="mt-0.5 text-xs text-[#9BAAC4]">
              Geser parameter untuk melihat perubahan kedalaman dan bentuk kurva cahaya.
            </p>
          </div>

          <ParameterSlider
            id="transit-radius-ratio"
            label="Rasio Radius (Rp / Rs)"
            value={radiusRatio}
            min={0.02}
            max={0.2}
            step={0.005}
            displayValue={radiusRatio.toFixed(3)}
            helperText="Ukuran planet relatif bintang"
            onChange={(val) => {
              setRadiusRatio(val);
              setLastChanged('radius');
            }}
          />

          <ParameterSlider
            id="transit-impact-param"
            label="Parameter Impak (b)"
            value={impactParameter}
            min={0}
            max={0.95}
            step={0.01}
            displayValue={impactParameter.toFixed(2)}
            unit="Rs"
            helperText="Jarak lintasan dari pusat"
            onChange={(val) => {
              setImpactParameter(val);
              setLastChanged('impact');
            }}
          />

          <ParameterSlider
            id="transit-speed"
            label="Kecepatan Simulasi"
            value={speed}
            min={0.25}
            max={3.0}
            step={0.25}
            displayValue={speed.toFixed(2)}
            unit="×"
            onChange={(val) => {
              setSpeed(val);
              setLastChanged('speed');
            }}
          />

          <ParameterSlider
            id="transit-timeline"
            label="Garis Waktu (Fase x / Rs)"
            value={phase}
            min={PHASE_MIN}
            max={PHASE_MAX}
            step={0.01}
            displayValue={`${phase >= 0 ? '+' : ''}${phase.toFixed(2)}`}
            onChange={(val) => {
              setIsPlaying(false);
              setPhase(val);
            }}
          />

          <div className="flex flex-wrap items-center gap-2.5 border-t border-[rgba(148,179,255,0.12)] pt-4">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#42D9FF] px-4 py-2.5 text-sm font-semibold text-[#070B18] hover:bg-[#6BE3FF] transition-colors whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  Jeda
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Putar
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[rgba(148,179,255,0.22)] bg-[#111C32] px-4 py-2.5 text-sm font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors"
              aria-label="Reset parameter simulasi transit"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="rounded-lg border border-[rgba(66,217,255,0.18)] bg-[#111C32] p-3.5 text-xs leading-relaxed text-[#F3F6FF]">
            <div className="mb-1 font-medium text-[#42D9FF]">Interpretasi Fisika</div>
            {contextualNote}
          </div>
        </section>

        {/* Visual Simulation + Live Light Curve */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-[#F3F6FF]">
                  Simulasi Cakram Bintang &amp; Planet
                </h2>
                <InfoTooltip text="Ketika planet melintas di depan bintang, luas cakram yang tertutup mengurangi fluks cahaya yang terukur secara langsung." />
              </div>
              <span className="font-mono text-xs text-[#9BAAC4] tabular-nums">
                {metrics.isGrazing ? 'Transit menyerempet' : 'Transit penuh'} · Fluks saat ini:{' '}
                <strong className="text-[#42D9FF]">{currentFlux.toFixed(5)}</strong>
              </span>
            </div>

            <TransitCanvas
              radiusRatio={radiusRatio}
              impactParameter={impactParameter}
              phase={phase}
            />
          </div>

          <div className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#F3F6FF]">
                Kurva Cahaya Ternormalisasi (Fluks = 1 − A_irisan / A_bintang)
              </h2>
              <span className="font-mono text-[11px] text-[#9BAAC4]">
                Garis ungu = posisi fase aktif
              </span>
            </div>
            <TransitLightCurveChart
              data={lightCurveData}
              currentPhase={phase}
              minFlux={metrics.minFlux}
            />
          </div>
        </div>
      </div>

      {/* Scientific Readout Cards */}
      <section aria-label="Hasil perhitungan transit" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          testId="transit-ratio-readout"
          label="Rasio Radius (Rp / Rs)"
          value={metrics.radiusRatio.toFixed(3)}
          caption={`(Rp/Rs)² = ${metrics.approxCentralDepthFraction.toFixed(4)}`}
          accent="cyan"
        />
        <StatCard
          testId="transit-depth-percent"
          label="Kedalaman Transit (%)"
          value={metrics.depthPercent.toFixed(3)}
          unit="%"
          caption={`Pendekatan pusat: ${(metrics.approxCentralDepthFraction * 100).toFixed(3)}%`}
          accent="violet"
        />
        <StatCard
          testId="transit-depth-ppm"
          label="Kedalaman Transit (ppm)"
          value={Math.round(metrics.depthPpm).toLocaleString('id-ID')}
          unit="ppm"
          caption="Bagian per juta dari kecerlangan awal"
          accent="blue"
        />
        <StatCard
          testId="transit-impact-readout"
          label="Parameter Impak (b)"
          value={metrics.impactParameter.toFixed(2)}
          unit="Rs"
          caption={metrics.isGrazing ? 'Status: Menyerempet tepi bintang' : 'Status: Transit penuh di dalam cakram'}
          accent="neutral"
        />
      </section>

      {/* Educational Explanation & Assumptions */}
      <section className="grid gap-6 rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <h2 className="text-lg font-semibold text-[#F3F6FF]">Memahami Fotometri Transit</h2>
          <p className="text-sm leading-relaxed text-[#9BAAC4]">
            Saat sebuah eksoplanet melintas tepat di antara bintang induk dan pengamat di Bumi,
            planet tersebut menghalangi sebagian kecil cahaya bintang. Penurunan sementara
            kecerlangan inilah yang dikenal sebagai <strong className="text-[#F3F6FF]">transit</strong>.
          </p>
          <p className="text-sm leading-relaxed text-[#9BAAC4]">
            Untuk transit penuh di depan bintang yang terang merata, kedalaman kurva cahaya dapat
            didekati sebagai <span className="font-mono text-[#42D9FF]">ΔF ≈ (Rp / Rs)²</span>.
            Pada kurva yang ditampilkan di atas, ASTRA menghitung{' '}
            <strong className="text-[#F3F6FF]">luas irisan proyeksi dua lingkaran secara eksak</strong>{' '}
            sehingga efek pergeseran lintasan (parameter impak <span className="font-mono">b</span>)
            dan transit menyerempet (<em>grazing</em>) terlihat jelas.
          </p>
        </div>

        <div className="rounded-lg border border-[rgba(148,179,255,0.12)] bg-[#111C32] p-4 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[#F3F6FF]">Asumsi Ilmiah Model</h3>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#9BAAC4]">
            <li>• Cakram bintang diproyeksikan sebagai lingkaran sempurna.</li>
            <li>• Kecerahan permukaan bintang dianggap seragam.</li>
            <li>• Tidak memperhitungkan penggelapan tepi (limb darkening).</li>
            <li>• Geometri lintasan lurus melintasi cakram bintang.</li>
          </ul>
        </div>
      </section>

      <AiInsightPanel
        mode="transit_tutor"
        title="Tutor AI Lab Transit"
        description="Meminta penjelasan kontekstual tentang kedalaman transit, bentuk kurva cahaya, dan parameter impak aktif saat ini."
        actionLabel="Jelaskan Parameter Ini"
        testId="ai-transit-tutor-panel"
        contextKey={`transit-${radiusRatio.toFixed(3)}-${impactParameter.toFixed(2)}`}
        questionPlaceholder="Contoh: Kenapa kurva menjadi lebih berbentuk V saat b diperbesar?"
        context={{
          radiusRatio,
          impactParameter,
          phase,
          currentFlux,
          depthPercent: metrics.depthPercent,
          depthPpm: metrics.depthPpm,
          approxCentralDepthFraction: metrics.approxCentralDepthFraction,
          isGrazing: metrics.isGrazing,
        }}
      />
    </div>
  );
}
