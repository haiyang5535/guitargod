import type { HTMLAttributes, ReactNode } from "react";
import { clsx } from "clsx";

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** Use the slightly lighter panel-2 surface. */
  raised?: boolean;
}

/** Rounded, bordered surface — the base building block for the app's layout. */
export function Panel({ className, raised, children, ...rest }: PanelProps) {
  return (
    <div
      className={clsx(
        "rounded-xl border border-border",
        raised ? "bg-panel-2" : "bg-panel",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Panel;
