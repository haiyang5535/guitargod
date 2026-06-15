import type { ReactNode } from "react";
import { clsx } from "clsx";

export interface StatProps {
  label: ReactNode;
  value: ReactNode;
  className?: string;
  /** Tint the value with the accent color. */
  accent?: boolean;
}

/** Compact label-over-value readout for transport bars and dashboards. */
export function Stat({ label, value, className, accent }: StatProps) {
  return (
    <div className={clsx("flex flex-col", className)}>
      <span className="text-xs uppercase tracking-wide text-muted">
        {label}
      </span>
      <span
        className={clsx(
          "text-lg font-semibold tabular-nums",
          accent ? "text-accent" : "text-text",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export default Stat;
