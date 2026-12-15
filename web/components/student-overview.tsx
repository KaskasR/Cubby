"use client";

import { Sparkles, TrendingDown, TrendingUp } from "lucide-react";

import { Tip } from "@/components/memory-ui";
import type { StudentPage } from "@/lib/contract";

/**
 * Learning-style cues read from what teachers wrote (helped before + notes).
 * These are labels over recalled text, not facts we invented: each chip shows the note it came from on hover.
 */
const CUES: { label: string; pattern: RegExp }[] = [
  { label: "Visual: drawings, arrays, grids", pattern: /\b(arrays?|grid|draw|drawing|pictures?|visual|diagrams?)\b/i },
  { label: "Works best with a partner", pattern: /\b(partner|pair|together|peer)\b/i },
  { label: "Rhythm and songs", pattern: /\b(songs?|sing|singing|skip-count\w*|chant|rhythm)/i },
  { label: "Hands-on, with objects", pattern: /\b(counters?|blocks?|hands-on|manipulative|baskets?)\b/i },
  { label: "Short bursts, not long worksheets", pattern: /\b(long worksheets?|loses (his|her|their) (attention|focus)|short (bursts|practice))\b/i },
  { label: "Rushes; needs to check work", pattern: /\b(rush|rushes|rushing|careless)\b/i },
  { label: "Loves sports", pattern: /\b(basketball|soccer|football|sport|scor)/i },
  { label: "Helps classmates", pattern: /\b(helps? (others|classmates)|peer helper|explains to)\b/i },
];

export function StudentOverview({ data }: { data: StudentPage }) {
  const latestTest = data.tests[data.tests.length - 1];
  const latest = data.skills
    .map((row) => ({ row, cell: [...row.cells].reverse().find((c) => c.score) }))
    .filter((x) => x.cell?.score);
  const ratio = (x: (typeof latest)[number]) => x.cell!.score!.correct / x.cell!.score!.total;
  const weakest = [...latest].sort((a, b) => ratio(a) - ratio(b))[0];
  const strongest = [...latest].sort((a, b) => ratio(b) - ratio(a))[0];
  const gaps = latest.filter((x) => x.cell!.level === "gap").length;

  // Biggest change on any skill from first to last score.
  const trends = data.skills
    .map((row) => {
      const s = row.cells.filter((c) => c.score);
      return s.length > 1 ? { name: row.skill.name, d: s[s.length - 1].score!.correct - s[0].score!.correct } : null;
    })
    .filter((x): x is { name: string; d: number } => !!x && x.d !== 0)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  const trend = trends[0];

  const texts = [...data.helped_before.map((h) => ({ text: h.text, by: `${h.teacher} · ${h.date}` })), ...data.notes.map((n) => ({ text: n.text, by: `${n.author} · ${n.date}` }))];
  const cues = CUES.map((c) => ({ ...c, from: texts.find((t) => c.pattern.test(t.text)) })).filter((c) => c.from);

  return (
    <section className="surface grid gap-6 p-6 lg:grid-cols-[1.1fr_1fr]" aria-labelledby="overview-title">
      <div className="space-y-5">
        <h2 id="overview-title" className="text-[17px] font-semibold">Child overview</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Fact label="Tests remembered" value={data.tests.length} sub={latestTest ? `latest ${latestTest.date}` : "none yet"} />
          <Fact label="Gaps now" value={gaps} sub={weakest ? `biggest: ${weakest.row.skill.name}` : "—"} tone={gaps ? "gap" : undefined} />
          <Fact label="Notes" value={data.notes.length} sub={`${new Set(data.notes.map((n) => n.author)).size} teacher(s)`} />
        </div>
        <ul className="space-y-2 text-sm">
          {strongest && (
            <li className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="size-2 rounded-full bg-level-strong" aria-hidden />
              Strongest: <strong className="font-semibold">{strongest.row.skill.name}</strong>
              <span className="text-muted-foreground">({strongest.cell!.score!.correct}/{strongest.cell!.score!.total})</span>
            </li>
          )}
          {weakest && weakest !== strongest && (
            <li className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="size-2 rounded-full bg-level-gap" aria-hidden />
              Needs the most help: <strong className="font-semibold">{weakest.row.skill.name}</strong>
              <span className="text-muted-foreground">({weakest.cell!.score!.correct}/{weakest.cell!.score!.total})</span>
            </li>
          )}
          {trend && (
            <li className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {trend.d > 0 ? <TrendingUp className="size-4 text-level-strong" aria-hidden /> : <TrendingDown className="size-4 text-level-gap" aria-hidden />}
              Biggest change: <strong className="font-semibold">{trend.name}</strong>
              <span className="text-muted-foreground">{trend.d > 0 ? "up" : "down"} {Math.abs(trend.d)} points across the years</span>
            </li>
          )}
        </ul>
      </div>

      <div className="rounded-2xl bg-background/70 p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-blue" aria-hidden />
          <h3 className="text-[15px] font-semibold">How {data.student.name} learns</h3>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Read from what past teachers wrote. Hover a cue to see the note it came from.</p>
        {cues.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No teacher notes about how {data.student.name} learns yet.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {cues.map((c) => (
              <li
                key={c.label}
                tabIndex={0}
                className="group/tip relative cursor-default rounded-full border border-white bg-card px-3 py-1.5 text-[13px] font-medium shadow-[var(--shadow-card)] outline-none"
              >
                {c.label}
                <Tip>
                  “{c.from!.text}”
                  <span className="mt-1.5 block text-xs text-muted-foreground">{c.from!.by}</span>
                </Tip>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Fact({ label, value, sub, tone }: { label: string; value: number; sub: string; tone?: "gap" }) {
  return (
    <div className="min-w-0 rounded-xl bg-background/70 px-4 py-3.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`display mt-1 text-[34px] leading-none tabular-nums ${tone === "gap" ? "text-level-gap" : ""}`}>{value}</p>
      <p className="mt-1.5 text-xs leading-snug text-muted-foreground">{sub}</p>
    </div>
  );
}
