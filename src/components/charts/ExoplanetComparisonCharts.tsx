import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ExoplanetRecord } from '../../types/exoplanet';
import { formatNumber } from '../../utils/format';
import { AiInsightPanel } from '../common/AiInsightPanel';

const PLANET_COLORS = ['#42D9FF', '#9177FF', '#328CFF'];

interface MetricChartConfig {
  key: keyof Pick<ExoplanetRecord, 'pl_rade' | 'pl_bmasse' | 'pl_orbper' | 'pl_eqt' | 'sy_dist'>;
  title: string;
  unit: string;
  decimals: number;
}

const METRICS: MetricChartConfig[] = [
  { key: 'pl_rade', title: 'Radius Planet', unit: 'R⊕', decimals: 2 },
  { key: 'pl_bmasse', title: 'Massa Planet', unit: 'M⊕', decimals: 2 },
  { key: 'pl_orbper', title: 'Periode Orbit', unit: 'hari', decimals: 2 },
  { key: 'pl_eqt', title: 'Suhu Kesetimbangan', unit: 'K', decimals: 0 },
  { key: 'sy_dist', title: 'Jarak dari Bumi', unit: 'parsec', decimals: 2 },
];

interface ExoplanetComparisonChartsProps {
  planets: ExoplanetRecord[];
  onRemove: (planetName: string) => void;
}

export function ExoplanetComparisonCharts({
  planets,
  onRemove,
}: ExoplanetComparisonChartsProps) {
  return (
    <div
      className="rounded-xl border border-[rgba(148,179,255,0.18)] bg-[#0D1426] p-5 sm:p-6"
      data-testid="exoplanet-comparison-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(148,179,255,0.14)] pb-4">
        <div>
          <h3 className="text-lg font-semibold text-[#F3F6FF]">Perbandingan Eksoplanet</h3>
          <p className="mt-0.5 text-xs text-[#9BAAC4]">
            Membandingkan {planets.length} planet terpilih menggunakan satuan ilmiah konsisten.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {planets.map((p, idx) => (
            <button
              key={p.pl_name}
              type="button"
              onClick={() => onRemove(p.pl_name)}
              className="flex items-center gap-2 rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-3 py-1.5 text-xs font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors"
              aria-label={`Hapus ${p.pl_name} dari perbandingan`}
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: PLANET_COLORS[idx % PLANET_COLORS.length] }}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{p.pl_name}</span>
              <span className="text-[#9BAAC4]" aria-hidden="true">
                ×
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Ringkasan tabel nilai eksak */}
      <div className="mt-4 overflow-x-auto astra-scroll">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[rgba(148,179,255,0.12)] text-[#9BAAC4]">
              <th className="py-2 pr-4 font-medium">Parameter</th>
              {planets.map((p) => (
                <th key={p.pl_name} className="py-2 px-3 font-medium text-[#F3F6FF] whitespace-nowrap">
                  {p.pl_name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(148,179,255,0.08)] font-mono tabular-nums">
            {METRICS.map((m) => (
              <tr key={m.key}>
                <td className="py-2 pr-4 font-sans text-[#9BAAC4] whitespace-nowrap">
                  {m.title} ({m.unit})
                </td>
                {planets.map((p) => {
                  const val = p[m.key];
                  return (
                    <td key={p.pl_name} className="py-2 px-3 text-[#F3F6FF] whitespace-nowrap">
                      {val === null ? 'Tidak tersedia' : `${formatNumber(val, m.decimals)} ${m.unit}`}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Grafik batang perbandingan per parameter */}
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {METRICS.map((metric) => {
          const chartData = planets.map((p, idx) => ({
            name: p.pl_name,
            value: p[metric.key],
            color: PLANET_COLORS[idx % PLANET_COLORS.length],
          }));
          const hasAnyValue = chartData.some((d) => d.value !== null);

          return (
            <div
              key={metric.key}
              className="rounded-lg border border-[rgba(148,179,255,0.12)] bg-[#111C32] p-4"
            >
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h4 className="text-sm font-medium text-[#F3F6FF]">{metric.title}</h4>
                <span className="font-mono text-[11px] text-[#9BAAC4]">{metric.unit}</span>
              </div>

              {hasAnyValue ? (
                <div className="h-[150px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData.map((d) => ({ ...d, plotVal: d.value ?? 0 }))}
                      margin={{ top: 6, right: 8, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid stroke="rgba(148,179,255,0.1)" vertical={false} />
                      <XAxis
                        dataKey="name"
                        stroke="#9BAAC4"
                        tick={{ fill: '#9BAAC4', fontSize: 10 }}
                        interval={0}
                      />
                      <YAxis
                        stroke="#9BAAC4"
                        width={46}
                        tick={{ fill: '#9BAAC4', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0D1426',
                          borderColor: 'rgba(148,179,255,0.28)',
                          borderRadius: '8px',
                          fontSize: '11px',
                          color: '#F3F6FF',
                          fontFamily: 'IBM Plex Mono',
                        }}
                        formatter={(_v: unknown, _n: unknown, item: { payload?: { value: number | null } }) => {
                          const raw = item?.payload?.value;
                          return [
                            raw === null || raw === undefined
                              ? 'Tidak tersedia'
                              : `${formatNumber(raw, metric.decimals)} ${metric.unit}`,
                            metric.title,
                          ];
                        }}
                      />
                      <Bar dataKey="plotVal" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.value === null ? 'rgba(155,170,196,0.18)' : entry.color}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-[150px] items-center justify-center text-xs text-[#9BAAC4]">
                  Data tidak tersedia untuk planet terpilih.
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6">
        <AiInsightPanel
          mode="exoplanet_compare"
          title="Analisis Perbandingan AI"
          description="Menyusun perbandingan objektif dari nilai terukur planet yang Anda centang."
          actionLabel="Bandingkan dengan AI"
          testId="ai-exoplanet-compare-panel"
          contextKey={planets.map((p) => p.pl_name).join('|')}
          context={{
            planets: planets.map((p) => ({
              pl_name: p.pl_name,
              hostname: p.hostname,
              pl_rade: p.pl_rade,
              pl_bmasse: p.pl_bmasse,
              pl_orbper: p.pl_orbper,
              pl_eqt: p.pl_eqt,
              sy_dist: p.sy_dist,
              discoverymethod: p.discoverymethod,
            })),
          }}
        />
      </div>
    </div>
  );
}
