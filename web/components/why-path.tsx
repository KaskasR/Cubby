"use client";

import { ChevronRight } from "lucide-react";

import type { Level, Score, Skill, Source } from "@/lib/contract";

type Step = { label: string; detail?: string; tone: "unit" | "skill" | "test" | "note" };

const TONE: Record<Step["tone"], string> = {
  unit: "border-primary/30 bg-primary text-primary-foreground",
  skill: "border-primary/25 bg-accent text-accent-foreground",
  test: "border-border bg-card text-foreground",
  note: "border-border bg-card text-foreground",
};

/** "Why?": draws the chain of memory behind a flag, e.g. Fractions → Multiplication → Maya's test → Ms. Rivera's note. */
export function WhyPath({
  unitName,
  student,
  skills,
  sources,
}: {
  unitName: string;
  student: string;
  skills: { skill: Skill; level: Level; score: Score }[];
  sources: Source[];
}) {
  const weakest = [...skills].sort((a, b) => a.score.correct / a.score.total - b.score.correct / b.score.total)[0];
  const test = sources.find((s) => s.kind === "test" || s.kind === "exam");
  const note = sources.find((s) => s.kind === "note");
  const steps: Step[] = [
    { label: unitName.replace(/^Unit \d+:\s*/, ""), detail: "this unit", tone: "unit" },
    ...(weakest ? [{ label: weakest.skill.name, detail: "builds on", tone: "skill" as const }] : []),
    ...(test && weakest
      ? [{ label: `${student}'s ${test.label}`, detail: `${weakest.score.correct}/${weakest.score.total}${test.date ? ` · ${test.date}` : ""}`, tone: "test" as const }]
      : []),
    ...(note ? [{ label: note.label, detail: note.date, tone: "note" as const }] : []),
  ];
  if (steps.length < 2) return null;
  return (
    <details className="group text-sm">
      <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1 font-medium text-primary hover:underline">
        Why?
        <ChevronRight className="size-3.5 transition-transform duration-150 group-open:rotate-90" aria-hidden />
      </summary>
      <ol className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={`Why ${student} is flagged`}>
        {steps.map((s, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-4 text-muted-foreground" aria-hidden />}
            <span className={`rounded-lg border px-2.5 py-1.5 leading-tight shadow-[var(--shadow-card)] ${TONE[s.tone]}`}>
              <span className="block text-[13px] font-semibold">{s.label}</span>
              {s.detail && <span className="block text-[11px] opacity-75">{s.detail}</span>}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}
