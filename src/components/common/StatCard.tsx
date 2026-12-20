import React from 'react';

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  caption?: string;
  accent?: 'cyan' | 'violet' | 'blue' | 'neutral';
  testId?: string;
}

const ACCENT_VALUE_CLASS: Record<NonNullable<StatCardProps['accent']>, string> = {
  cyan: 'text-[#42D9FF]',
  violet: 'text-[#9177FF]',
  blue: 'text-[#6BAEFF]',
  neutral: 'text-[#F3F6FF]',
};

export function StatCard({
  label,
  value,
  unit,
  caption,
  accent = 'neutral',
  testId,
}: StatCardProps) {
  return (
    <div
      data-testid={testId}
      className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] px-5 py-4"
    >
      <div className="text-xs font-medium tracking-wide text-[#9BAAC4]">{label}</div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span
          className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${ACCENT_VALUE_CLASS[accent]}`}
        >
          {value}
        </span>
        {unit ? (
          <span className="font-mono text-xs text-[#9BAAC4]">{unit}</span>
        ) : null}
      </div>
      {caption ? <p className="mt-1.5 text-xs leading-relaxed text-[#9BAAC4]">{caption}</p> : null}
    </div>
  );
}
