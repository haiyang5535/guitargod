// Roadmap + Daily Practice page. Owned by the Roadmap team.
//
// Left: an Acoustic | Electric ladder shown as a vertical stepped list grouped by
// stage; each lesson is a checkbox card backed by store.markLessonComplete and
// reflecting progress.completedLessons (with a per-stage completion count).
// Right: "Today's Practice" — the generated daily plan (with the embedded
// SpiderExercise), a streak display, and an "I practiced today" button.

import "./strings";
import { useMemo, useState } from "react";
import type { Instrument } from "../../shared/types";
import { useStore } from "../../shared/store";
import { useT } from "../../shared/i18n";
import { Button, Panel, Segmented, Stat } from "../../shared/ui";
import { LADDERS, lessonCount } from "./curriculum";
import type { Lesson, Stage } from "./curriculum";
import { generateDailyPlan } from "./dailyPlan";
import type { PlanBlock, PlanLevel, PlanSection } from "./dailyPlan";
import SpiderExercise from "./SpiderExercise";

export default function RoadmapPage() {
  const { t, i18n } = useT();
  const lang = i18n.language;

  const [instrument, setInstrument] = useState<Instrument>("acoustic");
  const [level, setLevel] = useState<PlanLevel>("beginner");

  const ladder = LADDERS[instrument];
  const plan = useMemo(() => generateDailyPlan(level), [level]);

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("roadmap.title")}</h1>
          <p className="text-sm text-muted">{t("roadmap.subtitle")}</p>
        </div>
        <Segmented
          ariaLabel={t("roadmap.chooseLadder")}
          options={[
            { value: "acoustic", label: t("roadmap.acoustic") },
            { value: "electric", label: t("roadmap.electric") },
          ]}
          value={instrument}
          onChange={(v) => setInstrument(v as Instrument)}
        />
      </header>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[3fr_2fr]">
        {/* Ladder column */}
        <div className="flex flex-col gap-4">
          <LadderProgress instrument={instrument} />
          {ladder.stages.map((stage) => (
            <StageBlock key={stage.id} stage={stage} lang={lang} />
          ))}
        </div>

        {/* Today's practice column */}
        <div className="flex flex-col gap-4">
          <StreakPanel />
          <TodaysPractice level={level} setLevel={setLevel} blocks={plan.blocks} total={plan.totalMinutes} lang={lang} />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function LadderProgress({ instrument }: { instrument: Instrument }) {
  const { t } = useT();
  const completed = useStore((s) => s.progress.completedLessons);
  const total = lessonCount(instrument);
  const ladder = LADDERS[instrument];
  const ladderIds = useMemo(
    () => new Set(ladder.stages.flatMap((s) => s.lessons.map((l) => l.id))),
    [ladder],
  );
  const done = completed.filter((id) => ladderIds.has(id)).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Panel className="flex items-center gap-4 p-4">
      <Stat
        label={t(`roadmap.${instrument}`)}
        value={t("roadmap.lessonsComplete", { done, total })}
        accent
      />
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-semibold tabular-nums text-accent">
        {pct}%
      </span>
    </Panel>
  );
}

function StageBlock({ stage, lang }: { stage: Stage; lang: string }) {
  const { t } = useT();
  const completed = useStore((s) => s.progress.completedLessons);
  const done = stage.lessons.filter((l) => completed.includes(l.id)).length;

  const stageTitle =
    lang === "zh" ? stage.titleZh : stage.titleEn;

  return (
    <Panel className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{stageTitle}</h2>
        <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted tabular-nums">
          {t("roadmap.lessonsComplete", { done, total: stage.lessons.length })}
        </span>
      </div>
      <ol className="flex flex-col gap-2">
        {stage.lessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} lang={lang} />
        ))}
      </ol>
    </Panel>
  );
}

function LessonCard({ lesson, lang }: { lesson: Lesson; lang: string }) {
  const { t } = useT();
  const isDone = useStore((s) => s.progress.completedLessons.includes(lesson.id));
  const markLessonComplete = useStore((s) => s.markLessonComplete);

  const title = lang === "zh" ? lesson.titleZh : lesson.titleEn;
  const desc = lang === "zh" ? lesson.descZh : lesson.descEn;
  const isRhythm = lesson.skill === "rhythm";

  return (
    <li>
      <label
        className={
          "flex cursor-pointer gap-3 rounded-lg border p-3 transition " +
          (isDone
            ? "border-accent/40 bg-panel-2"
            : "border-border bg-panel hover:bg-panel-2")
        }
      >
        <input
          type="checkbox"
          checked={isDone}
          onChange={() => markLessonComplete(lesson.id)}
          disabled={isDone}
          aria-label={t("roadmap.markDone")}
          className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={
                "font-medium " + (isDone ? "text-muted line-through" : "text-text")
              }
            >
              {title}
            </span>
            {isRhythm && (
              <span className="rounded-full bg-accent-2/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-2">
                {t("roadmap.rhythmTrack")}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-muted">{desc}</p>
        </div>
      </label>
    </li>
  );
}

/* -------------------------------------------------------------------------- */

function StreakPanel() {
  const { t } = useT();
  const streak = useStore((s) => s.progress.streak);
  const lastDate = useStore((s) => s.progress.lastPracticeDate);
  const bumpStreakToday = useStore((s) => s.bumpStreakToday);

  const today = todayKey();
  const loggedToday = lastDate === today;
  const dayLabel = t("roadmap.days", { count: streak });

  return (
    <Panel raised className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <Stat
          label={t("roadmap.streak")}
          value={`🔥 ${dayLabel}`}
          accent
        />
        <Button
          onClick={bumpStreakToday}
          disabled={loggedToday}
          variant={loggedToday ? "ghost" : "primary"}
        >
          {loggedToday
            ? t("roadmap.practicedAlready")
            : t("roadmap.practicedToday")}
        </Button>
      </div>
      <p className="text-xs text-muted">{t("roadmap.streakHint")}</p>
    </Panel>
  );
}

function TodaysPractice({
  level,
  setLevel,
  blocks,
  total,
  lang,
}: {
  level: PlanLevel;
  setLevel: (l: PlanLevel) => void;
  blocks: PlanBlock[];
  total: number;
  lang: string;
}) {
  const { t } = useT();

  return (
    <Panel className="flex flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{t("roadmap.todayTitle")}</h2>
          <p className="text-sm text-muted">{t("roadmap.todaySubtitle")}</p>
        </div>
        <Segmented
          ariaLabel={t("roadmap.todayTitle")}
          options={[
            { value: "beginner", label: t("roadmap.levelBeginner") },
            { value: "intermediate", label: t("roadmap.levelIntermediate") },
          ]}
          value={level}
          onChange={(v) => setLevel(v as PlanLevel)}
        />
      </div>

      <span className="text-sm font-medium text-accent">
        {t("roadmap.totalTime", { count: total })}
      </span>

      <ol className="flex flex-col gap-2">
        {blocks.map((block, i) => (
          <PlanBlockRow key={block.key} block={block} index={i + 1} lang={lang} />
        ))}
      </ol>

      <SpiderExercise />
    </Panel>
  );
}

const SECTION_KEY: Record<PlanSection, string> = {
  warmup: "roadmap.sectionWarmup",
  technique: "roadmap.sectionTechnique",
  repertoire: "roadmap.sectionRepertoire",
};

function PlanBlockRow({
  block,
  index,
  lang,
}: {
  block: PlanBlock;
  index: number;
  lang: string;
}) {
  const { t } = useT();
  const title = lang === "zh" ? block.titleZh : block.titleEn;
  const desc = lang === "zh" ? block.descZh : block.descEn;

  return (
    <li className="flex gap-3 rounded-lg border border-border bg-panel p-3">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-panel-2 text-xs font-semibold text-muted tabular-nums">
        {index}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-text">{title}</span>
          <span className="shrink-0 text-xs text-muted tabular-nums">
            {t("roadmap.minutes", { count: block.minutes })}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted">
            {t(SECTION_KEY[block.section])}
          </span>
          <p className="text-sm text-muted">{desc}</p>
        </div>
      </div>
    </li>
  );
}

/* -------------------------------------------------------------------------- */

/** Local YYYY-MM-DD — mirrors the store's todayKey for the "logged today" check. */
function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
