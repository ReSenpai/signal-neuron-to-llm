import { useId, type CSSProperties } from 'react';
import { formatNumber } from '../../lib/format';

interface RangeControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display?: string;
  ariaLabel?: string;
  tone?: 'orange' | 'blue' | 'lime' | 'sky' | 'pink';
}

export function RangeControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
  ariaLabel,
  tone = 'lime',
}: RangeControlProps) {
  const id = useId();
  const shown = display ?? formatNumber(value, 2);
  const progress = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return (
    <div className="range-control" data-tone={tone}>
      <span className="range-head">
        <label className="range-label" htmlFor={id}>
          {label}
        </label>
        <output className="range-value" htmlFor={id}>
          {shown}
        </output>
      </span>
      <input
        id={id}
        className="range-input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel ?? label}
        aria-valuetext={shown}
        style={{ '--range-progress': `${progress}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
