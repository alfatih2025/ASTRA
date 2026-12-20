import { useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  calculateCircularOrbit,
  getGravityExplanation,
  GRAVITATIONAL_CONSTANT_G,
} from '../utils/physics/gravityCalculations';
import { GravityCanvas } from '../components/simulations/GravityCanvas';
import { ParameterSlider } from '../components/common/ParameterSlider';
import { StatCard } from '../components/common/StatCard';
import { formatNumber } from '../utils/format';
import { AiInsightPanel } from '../components/common/AiInsightPanel';

export function GravityLab() {
  const [stellarMassSolar, setStellarMassSolar] = useState(1.0);
  const [orbitalRadiusAU, setOrbitalRadiusAU] = useState(1.0);
  const [speed, setSpeed] = useState(1.0);
  const [showTrail, setShowTrail] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [resetToken, setResetToken] = useState(0);
  const [lastChanged, setLastChanged] = useState<'mass' | 'radius' | 'speed' | undefined>();

  const metrics = useMemo(
    () => calculateCircularOrbit(stellarMassSolar, orbitalRadiusAU),
    [stellarMassSolar, orbitalRadiusAU]
  );

  const explanation = useMemo(
    () => getGravityExplanation(stellarMassSolar, orbitalRadiusAU, lastChanged),
    [stellarMassSolar, orbitalRadiusAU, lastChanged]
  );

  const handleReset = () => {
    setStellarMassSolar(1.0);
    setOrbitalRadiusAU(1.0);
    setSpeed(1.0);
    setShowTrail(true);
    setIsPlaying(true);
    setResetToken((n) => n + 1);
    setLastChanged(undefined);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#F3F6FF] sm:text-3xl">Lab Gravitasi</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#9BAAC4]">
          Simulator orbit melingkar Newtonian dengan konversi satuan SI penuh (konstanta G ={' '}
          <span className="font-mono text-[#F3F6FF]">
            {GRAVITATIONAL_CONSTANT_G.toExponential(4)} m³ kg⁻¹ s⁻²
          </span>
          ).
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <section
          aria-label="Kontrol simulasi gravitasi"
          className="space-y-6 rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-5 lg:col-span-4"
        >
          <div>
            <h2 className="text-base font-semibold text-[#F3F6FF]">Parameter Orbit</h2>
            <p className="mt-0.5 text-xs text-[#9BAAC4]">
              Kecepatan sudut animasi otomatis menyesuaikan massa bintang dan jarak orbit.
            </p>
          </div>

          <ParameterSlider
            id="gravity-mass"
            label="Massa Bintang Pusat"
            value={stellarMassSolar}
            min={0.2}
            max={5.0}
            step={0.1}
            displayValue={formatNumber(stellarMassSolar, 2)}
            unit="M☉"
            helperText="1,0 M☉ = Matahari"
            onChange={(val) => {
              setStellarMassSolar(val);
              setLastChanged('mass');
            }}
          />

          <ParameterSlider
            id="gravity-radius"
            label="Radius Orbit"
            value={orbitalRadiusAU}
            min={0.2}
            max={6.0}
            step={0.1}
            displayValue={formatNumber(orbitalRadiusAU, 2)}
            unit="AU"
            helperText="1,0 AU = jarak Bumi"
            onChange={(val) => {
              setOrbitalRadiusAU(val);
              setLastChanged('radius');
            }}
          />

          <ParameterSlider
            id="gravity-speed"
            label="Kecepatan Simulasi"
            value={speed}
            min={0.25}
            max={4.0}
            step={0.25}
            displayValue={formatNumber(speed, 2)}
            unit="×"
            onChange={(val) => {
              setSpeed(val);
              setLastChanged('speed');
            }}
          />

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[rgba(148,179,255,0.14)] bg-[#111C32] px-3.5 py-2.5 text-sm text-[#F3F6FF]">
            <span>Tampilkan jejak orbit</span>
            <input
              type="checkbox"
              checked={showTrail}
              onChange={(e) => setShowTrail(e.target.checked)}
              className="h-4 w-4 accent-[#42D9FF] cursor-pointer"
            />
          </label>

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
                  Mulai
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[rgba(148,179,255,0.22)] bg-[#111C32] px-4 py-2.5 text-sm font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors"
              aria-label="Reset parameter simulasi gravitasi"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="rounded-lg border border-[rgba(145,119,255,0.25)] bg-[#111C32] p-3.5 text-xs leading-relaxed text-[#F3F6FF]">
            <div className="mb-1 font-medium text-[#9177FF]">Makna Fisis</div>
            {explanation}
          </div>
        </section>

        {/* Orbital Visualization */}
        <section className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-4 sm:p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#F3F6FF]">Visualisasi Orbit Melingkar 2D</h2>
            <span className="font-mono text-xs text-[#9BAAC4] tabular-nums">
              1 detik (1×) = 45 hari simulasi
            </span>
          </div>
          <GravityCanvas
            stellarMassSolar={stellarMassSolar}
            orbitalRadiusAU={orbitalRadiusAU}
            angularVelocityRadPerDay={metrics.angularVelocityRadPerDay}
            speed={speed}
            isPlaying={isPlaying}
            showTrail={showTrail}
            orbitalVelocityKms={metrics.orbitalVelocityKms}
            resetToken={resetToken}
          />
          <p className="mt-3 text-xs text-[#9BAAC4]">
            Catatan skala visual: radius orbit pada kanvas dikompresi dengan akar kuadrat agar
            rentang 0,2 AU hingga 6,0 AU tetap terbaca jelas. Seluruh nilai angka dihitung memakai
            satuan meter, kilogram, dan detik yang sebenarnya.
          </p>
        </section>
      </div>

      {/* Scientific Readout Panel */}
      <section aria-label="Hasil perhitungan orbit" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Massa Pusat"
          value={formatNumber(metrics.stellarMassSolar, 2)}
          unit="M☉"
          caption={`${metrics.stellarMassKg.toExponential(2)} kg`}
        />
        <StatCard
          label="Radius Orbit"
          value={formatNumber(metrics.orbitalRadiusAU, 2)}
          unit="AU"
          caption={`${formatNumber(metrics.orbitalRadiusMeters / 1e9, 1)} juta km`}
        />
        <StatCard
          testId="gravity-velocity-readout"
          label="Kecepatan Orbit"
          value={formatNumber(metrics.orbitalVelocityKms, 2)}
          unit="km/s"
          caption="v = √(GM / r)"
          accent="cyan"
        />
        <StatCard
          testId="gravity-period-readout"
          label="Periode Orbit"
          value={formatNumber(metrics.orbitalPeriodYears, 2)}
          unit="tahun"
          caption={`${formatNumber(metrics.orbitalPeriodDays, 1)} hari`}
          accent="violet"
        />
        <StatCard
          label="Percepatan Gravitasi"
          value={formatNumber(metrics.gravitationalAccelerationMs2 * 1000, 2)}
          unit="mm/s²"
          caption="a = GM / r²"
          accent="blue"
        />
      </section>

      {/* Assumptions & Formulas */}
      <section className="grid gap-6 rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-7">
          <h2 className="text-lg font-semibold text-[#F3F6FF]">Rumus Mekanika Orbit</h2>
          <p className="text-sm leading-relaxed text-[#9BAAC4]">
            Pada orbit melingkar, gaya gravitasi berperan sebagai gaya sentripetal sehingga laju
            dan periode orbit bergantung langsung pada massa bintang pusat{' '}
            <span className="font-mono text-[#F3F6FF]">M</span> dan radius orbit{' '}
            <span className="font-mono text-[#F3F6FF]">r</span>:
          </p>
          <div className="mt-3 flex flex-wrap gap-3 font-mono text-sm">
            <span className="rounded-lg border border-[rgba(148,179,255,0.16)] bg-[#111C32] px-3.5 py-2 text-[#42D9FF]">
              v = √(GM / r)
            </span>
            <span className="rounded-lg border border-[rgba(148,179,255,0.16)] bg-[#111C32] px-3.5 py-2 text-[#9177FF]">
              T = 2π √(r³ / GM)
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-[rgba(148,179,255,0.12)] bg-[#111C32] p-4 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[#F3F6FF]">Asumsi &amp; Batasan Model</h3>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#9BAAC4]">
            <li>• Hanya terdapat satu massa pusat dominan.</li>
            <li>• Massa benda pengorbit dianggap dapat diabaikan.</li>
            <li>• Lintasan diasumsikan berbentuk lingkaran sempurna (eksentrisitas e = 0).</li>
            <li>• Menggunakan mekanika gravitasi Newtonian (non-relativistik).</li>
          </ul>
        </div>
      </section>

      <AiInsightPanel
        mode="gravity_tutor"
        title="Tutor AI Lab Gravitasi"
        description="Meminta penjelasan fisika orbit melingkar berdasarkan massa bintang dan jarak orbit yang sedang aktif."
        actionLabel="Jelaskan Orbit Ini"
        testId="ai-gravity-tutor-panel"
        contextKey={`gravity-${stellarMassSolar.toFixed(2)}-${orbitalRadiusAU.toFixed(2)}`}
        questionPlaceholder="Contoh: Apa yang terjadi pada periode orbit jika radius dijadikan 4 kali lipat?"
        context={{
          stellarMassSolar,
          orbitalRadiusAU,
          orbitalVelocityKms: metrics.orbitalVelocityKms,
          orbitalPeriodYears: metrics.orbitalPeriodYears,
          orbitalPeriodDays: metrics.orbitalPeriodDays,
          gravitationalAccelerationMs2: metrics.gravitationalAccelerationMs2,
        }}
      />
    </div>
  );
}
