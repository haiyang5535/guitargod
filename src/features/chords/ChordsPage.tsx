// Chords team owns this file. Searchable chord library with svguitar diagrams.
import "./strings"; // registers chords.* i18n keys (side-effect import, keep first)
import { useMemo, useState } from "react";
import { useT } from "../../shared/i18n";
import { Panel, Segmented } from "../../shared/ui";
import { useStore } from "../../shared/store";
import { ChordDiagram } from "./ChordDiagram";
import { chords as chordLibrary, chordNotes } from "./chordData";
import type { ChordEntry, ChordType } from "./chordData";

type TypeFilter = "all" | ChordType;
type InstrumentFilter = "all" | "acoustic" | "electric";

const ELECTRIC_ACCENT = "#e05a45";
const ACOUSTIC_ACCENT = "#e0a458";

function matchesInstrument(c: ChordEntry, f: InstrumentFilter): boolean {
  if (f === "all") return true;
  if (f === "acoustic") return c.forAcoustic;
  return c.forElectric;
}

export default function ChordsPage() {
  const { t } = useT();
  const playerInstrument = useStore((s) => s.player.instrument);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [instrumentFilter, setInstrumentFilter] =
    useState<InstrumentFilter>("all");

  const typeOptions = useMemo(
    () =>
      (["all", "open", "barre", "power", "7th"] as TypeFilter[]).map((v) => ({
        value: v,
        label: t(`chords.type.${v}`),
      })),
    [t],
  );

  const instrumentOptions = useMemo(
    () =>
      (["all", "acoustic", "electric"] as InstrumentFilter[]).map((v) => ({
        value: v,
        label: t(`chords.instrument.${v}`),
      })),
    [t],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chordLibrary.filter((c) => {
      if (typeFilter !== "all" && c.type !== typeFilter) return false;
      if (!matchesInstrument(c, instrumentFilter)) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, typeFilter, instrumentFilter]);

  // Accent follows the currently selected practice instrument, with the
  // instrument filter as an override (filtering to electric tints diagrams red).
  const accent =
    instrumentFilter === "electric"
      ? ELECTRIC_ACCENT
      : instrumentFilter === "acoustic"
        ? ACOUSTIC_ACCENT
        : playerInstrument === "electric"
          ? ELECTRIC_ACCENT
          : ACOUSTIC_ACCENT;

  return (
    <div className="flex h-full flex-col gap-4 overflow-hidden">
      {/* Header + controls */}
      <Panel className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{t("chords.title")}</h1>
          <p className="text-sm text-muted">{t("chords.subtitle")}</p>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("chords.searchPlaceholder")}
          aria-label={t("common.search")}
          className="w-full rounded-lg border border-border bg-panel-2 px-4 py-2.5 text-text placeholder:text-muted focus:border-accent focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">
              {t("chords.filterType")}
            </span>
            <Segmented<TypeFilter>
              options={typeOptions}
              value={typeFilter}
              onChange={setTypeFilter}
              ariaLabel={t("chords.filterType")}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">
              {t("chords.filterInstrument")}
            </span>
            <Segmented<InstrumentFilter>
              options={instrumentOptions}
              value={instrumentFilter}
              onChange={setInstrumentFilter}
              ariaLabel={t("chords.filterInstrument")}
            />
          </div>
        </div>
      </Panel>

      {/* Results */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {results.length === 0 ? (
          <Panel className="flex h-full min-h-[200px] items-center justify-center p-12 text-center">
            <p className="text-muted">{t("chords.empty")}</p>
          </Panel>
        ) : (
          <>
            <p className="mb-3 text-xs text-muted">
              {t("chords.count", { count: results.length })}
            </p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
              {results.map((c) => {
                const notes = chordNotes(c);
                return (
                  <Panel
                    key={c.name}
                    raised
                    className="flex flex-col items-center gap-2 p-4"
                  >
                    <ChordDiagram chord={c} accentColor={accent} />
                    <div className="flex flex-col items-center gap-0.5 text-center">
                      <span className="text-lg font-semibold">{c.name}</span>
                      {notes.length > 0 && (
                        <span className="text-xs text-muted">
                          {notes.join(" · ")}
                        </span>
                      )}
                    </div>
                  </Panel>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
