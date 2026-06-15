// Small inline SVG icons (lucide-style, no external deps). Foundation owns this.
import type { SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function PlayIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

export function TunerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3v18" />
      <path d="M5 8l7-5 7 5" />
      <circle cx="12" cy="16" r="2.5" />
    </svg>
  );
}

export function MetronomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M9 3h6l3 18H6L9 3z" />
      <path d="M12 6l4 9" />
      <path d="M7.5 16h9" />
    </svg>
  );
}

export function ChordsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <path d="M4 8h16M4 13h16M8 3v18M12 3v18M16 3v18" />
    </svg>
  );
}

export function RoadmapIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="12" r="2" />
      <circle cx="6" cy="18" r="2" />
      <path d="M8 6h6a3 3 0 0 1 0 6H8M16 12H8a3 3 0 0 0 0 6h-2" />
    </svg>
  );
}

export function TutorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" />
      <path d="M9 10h.01M13 10h.01" />
    </svg>
  );
}

/** App mark — a stylized guitar. */
export function GuitarMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={24} height={24} {...props}>
      <path d="M16 4l4 4-2 2" />
      <path d="M14 6l4 4" />
      <circle cx="9" cy="15" r="5.5" />
      <circle cx="9" cy="15" r="1.6" />
      <path d="M12.9 11.1l3.5-3.5" />
    </svg>
  );
}
