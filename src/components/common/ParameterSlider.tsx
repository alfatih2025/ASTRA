interface ParameterSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  unit?: string;
  helperText?: string;
  onChange: (value: number) => void;
}

export function ParameterSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  displayValue,
  unit,
  helperText,
  onChange,
}: ParameterSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-[#F3F6FF]">
          {label}
        </label>
        <div className="font-mono text-sm font-semibold text-[#42D9FF] tabular-nums whitespace-nowrap shrink-0">
          {displayValue}
          {unit ? <span className="ml-1 text-xs font-normal text-[#9BAAC4]">{unit}</span> : null}
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="astra-slider"
      />
      <div className="flex items-center justify-between text-xs font-mono text-[#9BAAC4] tabular-nums">
        <span>
          {min}
          {unit ? ` ${unit}` : ''}
        </span>
        {helperText ? (
          <span className="font-sans text-[11px] text-[#9BAAC4] truncate px-2 text-center">
            {helperText}
          </span>
        ) : null}
        <span>
          {max}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
    </div>
  );
}
