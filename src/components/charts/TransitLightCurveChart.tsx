import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LightCurvePoint } from '../../types/simulation';

interface TransitLightCurveChartProps {
  data: LightCurvePoint[];
  currentPhase: number;
  minFlux: number;
}

export function TransitLightCurveChart({
  data,
  currentPhase,
  minFlux,
}: TransitLightCurveChartProps) {
  const depth = Math.max(0.002, 1 - minFlux);
  const yMin = Math.max(0.9, Number((1 - depth * 1.45).toFixed(4)));
  const yMax = Number((1 + Math.max(0.0005, depth * 0.18)).toFixed(4));

  return (
    <div className="h-[260px] w-full" data-testid="transit-light-curve-chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 20, left: 6, bottom: 20 }}>
          <CartesianGrid stroke="rgba(148,179,255,0.12)" strokeDasharray="3 3" />
          <XAxis
            dataKey="phase"
            type="number"
            domain={[-1.6, 1.6]}
            tickCount={9}
            stroke="#9BAAC4"
            tick={{ fill: '#9BAAC4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            label={{
              value: 'Fase transit ternormalisasi (x / R*)',
              position: 'insideBottom',
              offset: -12,
              fill: '#9BAAC4',
              fontSize: 11,
            }}
          />
          <YAxis
            domain={[yMin, yMax]}
            stroke="#9BAAC4"
            width={68}
            tickFormatter={(v: number) => v.toFixed(depth < 0.005 ? 4 : 3)}
            tick={{ fill: '#9BAAC4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            label={{
              value: 'Fluks ternormalisasi',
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
              return [Number.isFinite(num) ? num.toFixed(6) : '—', 'Fluks relatif'];
            }}
            labelFormatter={(label: unknown) => {
              const num = typeof label === 'number' ? label : Number(label);
              return `Fase: ${Number.isFinite(num) ? num.toFixed(2) : label} R*`;
            }}
          />
          <ReferenceLine
            y={1}
            stroke="rgba(148,179,255,0.32)"
            strokeDasharray="4 4"
          />
          <ReferenceLine
            x={Number(currentPhase.toFixed(3))}
            stroke="#9177FF"
            strokeWidth={1.5}
          />
          <Line
            type="monotone"
            dataKey="flux"
            stroke="#42D9FF"
            strokeWidth={2.2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
