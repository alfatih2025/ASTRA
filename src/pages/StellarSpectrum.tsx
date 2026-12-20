import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  BOLTZMANN_CONSTANT_K,
  calculateBlackbodyMetrics,
  generateBlackbodyCurve,
  getBlackbodyExplanation,
  PLANCK_CONSTANT_H,
  SPEED_OF_LIGHT_C,
  WIEN_CONSTANT_B,
} from '../utils/physics/blackbodyCalculations';
import { BlackbodySpectrumChart } from '../components/charts/BlackbodySpectrumChart';
import { ParameterSlider } from '../components/common/ParameterSlider';
import { StatCard } from '../components/common/StatCard';
import { AiInsightPanel } from '../components/common/AiInsightPanel';

const STAR_PRESETS = [
  { name: 'Katai Merah (M)', temp: 3000 },
  { name: 'Matahari (G)', temp: 5778 },
  { name: 'Sirius A (A)', temp: 9940 },
  { name: 'Bintang Panas (B)', temp: 12000 },
];

export function StellarSpectrum() {
  const [temperatureK, setTemperatureK] = useState(5778);

  const metrics = useMemo(() => calculateBlackbodyMetrics(temperatureK), [temperatureK]);
  const curveData = useMemo(
    () => generateBlackbodyCurve(temperatureK, 100, 3000, 20),
    [temperatureK]
  );
  const explanation = useMemo(() => getBlackbodyExplanation(temperatureK), [temperatureK]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#F3F6FF] sm:text-3xl">Spektrum Bintang</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#9BAAC4]">
          Simulator radiasi benda hitam ideal berdasarkan Hukum Planck dan Hukum Pergeseran Wien.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls + Visual star color preview */}
        <section
          aria-label="Kontrol suhu bintang"
          className="space-y-6 rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-5 lg:col-span-4"
        >
          {/* Star color swatch */}
          <div className="flex items-center gap-4 rounded-xl border border-[rgba(148,179,255,0.12)] bg-[#111C32] p-4">
            <div
              className="h-14 w-14 shrink-0 rounded-full border border-white/20 transition-colors duration-200"
              style={{
                background: `radial-gradient(circle at 38% 35%, #ffffff 0%, ${metrics.colorHex} 58%, #091022 100%)`,
                boxShadow: `0 0 28px ${metrics.colorHex}55`,
              }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="text-xs text-[#9BAAC4]">Estimasi Warna &amp; Kelas</div>
              <div className="mt-0.5 text-sm font-semibold text-[#F3F6FF] truncate">
                {metrics.spectralClassApprox}
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#9BAAC4] tabular-nums">
                T = {Math.round(metrics.temperatureK).toLocaleString('id-ID')} K
              </div>
            </div>
          </div>

          <ParameterSlider
            id="spectrum-temperature"
            label="Suhu Fotosfer Model (T)"
            value={temperatureK}
            min={2500}
            max={12000}
            step={50}
            displayValue={Math.round(temperatureK).toLocaleString('id-ID')}
            unit="K"
            helperText="Matahari ≈ 5.778 K"
            onChange={setTemperatureK}
          />

          <div className="space-y-2">
            <div className="text-xs font-medium text-[#9BAAC4]">Preset Suhu Bintang</div>
            <div className="grid grid-cols-2 gap-2">
              {STAR_PRESETS.map((preset) => {
                const active = Math.abs(temperatureK - preset.temp) < 25;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setTemperatureK(preset.temp)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-[#42D9FF] bg-[#42D9FF]/12 text-[#F3F6FF]'
                        : 'border-[rgba(148,179,255,0.16)] bg-[#111C32] text-[#9BAAC4] hover:border-[#42D9FF]/40 hover:text-[#F3F6FF]'
                    }`}
                  >
                    <div className="font-medium truncate">{preset.name}</div>
                    <div className="font-mono text-[11px] tabular-nums">
                      {preset.temp.toLocaleString('id-ID')} K
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTemperatureK(5778)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-4 py-2 text-xs font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset ke Suhu Matahari (5.778 K)
          </button>

          <div className="rounded-lg border border-[rgba(66,217,255,0.18)] bg-[#111C32] p-3.5 text-xs leading-relaxed text-[#F3F6FF]">
            <div className="mb-1 font-medium text-[#42D9FF]">Interpretasi Fisika</div>
            {explanation}
          </div>
        </section>

        {/* Planck Spectrum Chart */}
        <section className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-4 sm:p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#F3F6FF]">
              Kurva Radiasi Planck Ternormalisasi (100–3.000 nm)
            </h2>
            <span className="font-mono text-xs text-[#42D9FF] tabular-nums">
              λmax = {metrics.peakWavelengthNm.toFixed(1)} nm
            </span>
          </div>

          <BlackbodySpectrumChart
            data={curveData}
            peakWavelengthNm={metrics.peakWavelengthNm}
            starColorHex={metrics.colorHex}
          />

          <p className="mt-3 text-xs leading-relaxed text-[#9BAAC4]">
            Catatan ilmiah: Kurva ini merupakan{' '}
            <strong className="text-[#F3F6FF]">model benda hitam ideal</strong> yang dinormalisasi
            terhadap intensitas puncaknya agar bentuk distribusi antar suhu mudah dibandingkan.
            Spektrum bintang nyata juga menampilkan garis absorpsi unsur kimia dan efek atmosfer.
          </p>
        </section>
      </div>

      {/* Scientific Readouts */}
      <section aria-label="Hasil perhitungan spektrum" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          testId="spectrum-temp-readout"
          label="Suhu Terpilih"
          value={Math.round(metrics.temperatureK).toLocaleString('id-ID')}
          unit="K"
          caption="Rentang model: 2.500 – 12.000 K"
          accent="neutral"
        />
        <StatCard
          testId="spectrum-peak-readout"
          label="Panjang Gelombang Puncak (λmax)"
          value={metrics.peakWavelengthNm.toFixed(1)}
          unit="nm"
          caption="Hukum Wien: λmax = b / T"
          accent="cyan"
        />
        <StatCard
          testId="spectrum-region-readout"
          label="Wilayah Spektral Dominan"
          value={metrics.dominantRegion}
          caption="UV < 380 nm · Tampak 380–750 nm · IR > 750 nm"
          accent="violet"
        />
        <StatCard
          label="Radiansi Puncak (B_max)"
          value={(metrics.peakRadiance / 1e13).toFixed(2)}
          unit="×10¹³"
          caption="W sr⁻¹ m⁻³ (sebelum normalisasi)"
          accent="blue"
        />
      </section>

      {/* Educational Section & Constants */}
      <section className="grid gap-6 rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-lg font-semibold text-[#F3F6FF]">
            Mengapa Bintang Panas Berwarna Biru?
          </h2>
          <p className="text-sm leading-relaxed text-[#9BAAC4]">
            Pada suhu tinggi, partikel di fotosfer bintang bergerak dan bertumbukan lebih energik
            sehingga foton rata-rata yang dipancarkan memiliki energi lebih besar. Karena energi
            foton berbanding terbalik dengan panjang gelombang (<span className="font-mono text-[#F3F6FF]">E = hc/λ</span>),
            puncak kurva bergeser ke panjang gelombang yang lebih pendek (biru atau ultraviolet).
          </p>
          <p className="text-sm leading-relaxed text-[#9BAAC4]">
            Sebaliknya, bintang yang lebih dingin memiliki puncak emisi di wilayah cahaya merah
            hingga inframerah sehingga tampak berwarna jingga atau kemerahan.
          </p>
        </div>

        <div className="rounded-lg border border-[rgba(148,179,255,0.12)] bg-[#111C32] p-4 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[#F3F6FF]">Konstanta Fisika Digunakan</h3>
          <dl className="mt-2.5 space-y-1.5 font-mono text-xs text-[#9BAAC4] tabular-nums">
            <div className="flex justify-between gap-2">
              <dt>h (Planck)</dt>
              <dd className="text-[#F3F6FF]">{PLANCK_CONSTANT_H.toExponential(4)} J·s</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>c (cahaya)</dt>
              <dd className="text-[#F3F6FF]">{SPEED_OF_LIGHT_C.toExponential(4)} m/s</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>k_B (Boltzmann)</dt>
              <dd className="text-[#F3F6FF]">{BOLTZMANN_CONSTANT_K.toExponential(4)} J/K</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>b (Wien)</dt>
              <dd className="text-[#F3F6FF]">{WIEN_CONSTANT_B.toExponential(4)} m·K</dd>
            </div>
          </dl>
        </div>
      </section>

      <AiInsightPanel
        mode="spectrum_tutor"
        title="Tutor AI Spektrum Bintang"
        description="Memahami hubungan suhu fotosfer, puncak panjang gelombang Wien, dan warna bintang pada suhu aktif saat ini."
        actionLabel="Jelaskan Spektrum Ini"
        testId="ai-spectrum-tutor-panel"
        contextKey={`spectrum-${Math.round(temperatureK)}`}
        questionPlaceholder="Contoh: Mengapa puncak emisi Matahari berada di hijau tetapi tampak putih kekuningan?"
        context={{
          temperatureK: metrics.temperatureK,
          peakWavelengthNm: metrics.peakWavelengthNm,
          dominantRegion: metrics.dominantRegion,
          spectralClassApprox: metrics.spectralClassApprox,
        }}
      />
    </div>
  );
}
