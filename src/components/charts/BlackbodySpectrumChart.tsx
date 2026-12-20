import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SpectrumPoint } from '../../types/simulation';

interface BlackbodySpectrumChartProps {
  data: SpectrumPoint[];
  peakWavelengthNm: number;
  starColorHex: string;
}

export function BlackbodySpectrumChart({
  data,
  peakWavelengthNm,
  starColorHex,
}: BlackbodySpectrumChartProps) {
  return (
    <div className="h-[310px] w-full" data-testid="blackbody-spectrum-chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 28, right: 20, left: 6, bottom: 24 }}>
          <defs>
            <linearGradient id="astraPlanckFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={starColorHex} stopOpacity={0.42} />
              <stop offset="95%" stopColor={starColorHex} stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="astraVisibleBand" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6D28D9" stopOpacity={0.22} />
              <stop offset="22%" stopColor="#2563EB" stopOpacity={0.22} />
              <stop offset="46%" stopColor="#16A34A" stopOpacity={0.2} />
              <stop offset="70%" stopColor="#EAB308" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#DC2626" stopOpacity={0.22} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(148,179,255,0.12)" strokeDasharray="3 3" />
          {/* Rentang cahaya tampak 380–750 nm */}
          <ReferenceArea
            x1={380}
            x2={750}
            fill="url(#astraVisibleBand)"
            label={{
              value: 'Tampak',
              position: 'insideBottom',
              fill: '#F3F6FF',
              fontSize: 10,
              fontFamily: 'IBM Plex Mono',
            }}
          />
          <XAxis
            dataKey="wavelengthNm"
            type="number"
            domain={[100, 3000]}
            ticks={[100, 380, 750, 1000, 1500, 2000, 2500, 3000]}
            stroke="#9BAAC4"
            tick={{ fill: '#9BAAC4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            label={{
              value: 'Panjang gelombang λ (nm)',
              position: 'insideBottom',
              offset: -16,
              fill: '#9BAAC4',
              fontSize: 11,
            }}
          />
          <YAxis
            domain={[0, 1.08]}
            ticks={[0, 0.25, 0.5, 0.75, 1.0]}
            stroke="#9BAAC4"
            width={52}
            tickFormatter={(v: number) => v.toFixed(2)}
            tick={{ fill: '#9BAAC4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            label={{
              value: 'Intensitas relatif',
              angle: -90,
              position: 'insideLeft',
              offset: 4,
              fill: '#9BAAC4',
              fontSize: 11,
              style: { textAnchor: 'middle' },
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0D1426',
              borderColor: 'rgba(148,179,255,0.28)',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#F3F6FF',
              fontFamily: 'IBM Plex Mono',
            }}
            formatter={(value: unknown) => {
              const num = typeof value === 'number' ? value : Number(value);
              return [Number.isFinite(num) ? num.toFixed(4) : '—', 'Intensitas ternormalisasi'];
            }}
            labelFormatter={(label: unknown) => `λ = ${label} nm`}
          />
          <ReferenceLine
            x={Math.min(3000, Math.max(100, Math.round(peakWavelengthNm)))}
            stroke="#42D9FF"
            strokeWidth={1.6}
            strokeDasharray="4 3"
            label={{
              value: `λmax ${peakWavelengthNm.toFixed(0)} nm`,
              position: 'top',
              dy: -4,
              fill: '#42D9FF',
              fontSize: 10,
              fontFamily: 'IBM Plex Mono',
            }}
          />
          <Area
            type="monotone"
            dataKey="normalizedIntensity"
            stroke={starColorHex}
            strokeWidth={2.4}
            fill="url(#astraPlanckFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
