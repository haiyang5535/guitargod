import type { ButtonHTMLAttributes, ReactNode } from "react";
import { clsx } from "clsx";

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible label — required since the button is icon-only. */
  label: string;
  active?: boolean;
  children?: ReactNode;
}

/** Square, icon-only button. Pass an inline SVG / unicode glyph as children. */
export function IconButton({
  label,
  active,
  className,
  type = "button",
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={clsx(
        "inline-flex h-10 w-10 items-center justify-center rounded-lg border transition disabled:opacity-50 disabled:pointer-events-none",
        active
          ? "border-accent text-accent bg-panel-2"
          : "border-border text-muted hover:text-text hover:bg-panel-2",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export default IconButton;
