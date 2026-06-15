import { useEffect, useRef } from "react";
import { SVGuitarChord } from "svguitar";
import type { Finger } from "svguitar";
import type { ChordEntry } from "./chordData";

// Dark "studio" theme aligned with the app tokens. svguitar draws an SVG; we keep
// the background transparent (the surrounding Panel provides the dark surface),
// use light strokes for the grid/strings and a warm amber accent for finger dots.
const TEXT = "#e8e9ec";
const MUTED = "#2a2e37";
const ACCENT = "#e0a458";

interface ChordDiagramProps {
  chord: ChordEntry;
  /** Accent color override (electric uses the red accent-2). */
  accentColor?: string;
}

export function ChordDiagram({ chord, accentColor = ACCENT }: ChordDiagramProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<SVGuitarChord | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Build svguitar fingers. Muted strings are encoded as a finger with fret 'x'.
    const fingers: Finger[] = [
      ...chord.fingers.map(
        ([str, fret, text]) => [str, fret, text] as Finger,
      ),
      ...(chord.mutedStrings ?? []).map((str) => [str, "x"] as Finger),
    ];

    const chart = new SVGuitarChord(host);
    chartRef.current = chart;

    chart
      .configure({
        // Layout
        frets: 4,
        position: chord.position ?? 1,
        fingerSize: 0.65,
        fretSize: 1.4,
        sidePadding: 0.25,
        // Colors — transparent bg, light grid, warm finger dots
        backgroundColor: "none",
        color: TEXT,
        fretColor: MUTED,
        stringColor: TEXT,
        fingerColor: accentColor,
        fingerTextColor: "#0e0f13",
        fingerTextSize: 22,
        fretLabelColor: TEXT,
        tuningsColor: TEXT,
        strokeWidth: 1.5,
        nutWidth: 8,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      })
      .chord({
        fingers,
        barres: (chord.barres ?? []).map((b) => ({
          fromString: b.fromString,
          toString: b.toString,
          fret: b.fret,
        })),
      })
      .draw();

    return () => {
      // Remove the rendered SVG from the DOM and drop the reference.
      try {
        chartRef.current?.remove();
      } catch {
        // remove() can throw if the renderer was never attached; ignore.
      }
      chartRef.current = null;
      // Defensive: clear any leftover children before the next draw.
      if (host) host.innerHTML = "";
    };
  }, [chord, accentColor]);

  return (
    <div
      ref={hostRef}
      className="mx-auto w-full max-w-[180px]"
      aria-label={`${chord.name} chord diagram`}
      role="img"
    />
  );
}

export default ChordDiagram;
