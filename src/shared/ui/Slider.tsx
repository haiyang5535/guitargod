import type { InputHTMLAttributes, ReactNode } from "react";
import { clsx } from "clsx";

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> {
  label?: ReactNode;
  /** Formatted display of the current value, shown next to the label. */
  valueLabel?: ReactNode;
  value: number;
}

/** Labeled range input with the active portion tinted by the accent color. */
export function Slider({
  label,
  valueLabel,
  className,
  value,
  min = 0,
  max = 100,
  ...rest
}: SliderProps) {
  const lo = Number(min);
  const hi = Number(max);
  const pct = hi > lo ? ((value - lo) / (hi - lo)) * 100 : 0;

  return (
    <label className={clsx("block select-none", className)}>
      {(label || valueLabel) && (
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">{label}</span>
          {valueLabel != null && (
            <span className="font-medium text-text tabular-nums">
              {valueLabel}
            </span>
          )}
        </div>
      )}
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        className="h-2 w-full cursor-pointer appearance-none rounded-full outline-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-accent"
        style={{
          background: `linear-gradient(to right, var(--color-accent) ${pct}%, var(--color-border) ${pct}%)`,
        }}
        {...rest}
      />
    </label>
  );
}

export default Slider;
