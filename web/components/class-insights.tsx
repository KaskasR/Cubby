"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";

import { useOpenSource } from "@/components/source-viewer";
import { SourceChip, Tip } from "@/components/memory-ui";
import { api } from "@/lib/api";
import { useAppState } from "@/lib/app-state";
import type { Level, StudentPage, StudentRef } from "@/lib/contract";
import { cn } from "@/lib/utils";

const LEVEL_WORD: Record<Level, string> = { strong: "Strong", shaky: "Shaky", gap: "Gap", not_tested: "Not tested" };
const LEVEL_CELL: Record<Level, string> = {
  strong: "bg-level-strong-bg text-level-strong",
  shaky: "bg-level-shaky-bg text-level-shaky",
  gap: "bg-level-gap-bg text-level-gap",
  not_tested: "bg-level-none-bg text-level-none",
};
const LEVEL_BAR: Record<Level, string> = {
  strong: "bg-level-strong",
  shaky: "bg-level-shaky",
  gap: "bg-level-gap",
  not_tested: "bg-level-none",
};

// The team's rule: 6-8 Strong, 5 Shaky, 4 or below Gap (on 8 questions). Averages use the same cut points.
function levelOf(avg: number, total: number): Level {
  const on8 = (avg / total) * 8;
  if (on8 >= 6) return "strong";
  if (on8 >= 5) return "shaky";
  return "gap";
}

/**
 * Class at a glance: average by skill (lowest first) and a students-by-skills heatmap for one test.
 * Every number is counted here in plain code from what /students/{id} recalled from Cognee.
 */
export function ClassInsights({ students }: { students: StudentRef[] }) {
  const { memory, resetCount } = useAppState();
  const openSource = useOpenSource();
  const [pages, setPages] = useState<StudentPage[] | null>(null);
  const [testId, setTestId] = useState<string | null>(null);
  const [skillId, setSkillId] = useState<string | null>(null);

  useEffect(() => {
    if (!students.length) return;
    let live = true;
    Promise.all(students.map((s) => api.student(s.id, memory).catch(() => null))).then((r) => {
      if (live) setPages(r.filter((p): p is StudentPage => !!p));
    });
    return () => {
      live = false;
    };
  }, [students, memory, resetCount]);

  const tests = useMemo(() => pages?.find((p) => p.tests.length)?.tests ?? [], [pages]);
  const activeTest = tests.find((t) => t.id === testId) ?? tests[tests.length - 1];

  const { bars, rows, skills } = useMemo(() => {
    if (!pages || !activeTest) return { bars: [], rows: [], skills: [] };
    const skills = new Map<string, string>();
    const rows = pages.map((p) => {
      const cells = new Map<string, { correct: number; total: number; level: Level }>();
      for (const s of p.skills) {
        const c = s.cells.find((x) => x.test_id === activeTest.id);
        if (c?.score) {
          skills.set(s.skill.id, s.skill.name);
          cells.set(s.skill.id, { ...c.score, level: c.level });
        }
      }
      return { student: p.student, cells };
    });
    const bars = [...skills].map(([id, name]) => {
      const scores = rows.map((r) => r.cells.get(id)).filter((c): c is NonNullable<typeof c> => !!c);
      const total = scores[0]?.total ?? 8;
      const avg = scores.reduce((a, c) => a + c.correct, 0) / Math.max(scores.length, 1);
      const below = scores.filter((c) => (c.correct / c.total) * 8 < 5).length;
      return { id, name, avg, total, count: scores.length, below, level: levelOf(avg, total) };
    });
    bars.sort((a, b) => a.avg / a.total - b.avg / b.total);
    return { bars, rows, skills: bars.map((b) => ({ id: b.id, name: b.name })) };
  }, [pages, activeTest]);

  const picked = bars.find((b) => b.id === skillId);
  const testSource = activeTest && { dataset: "student_tests", kind: "test" as const, label: activeTest.label, date: activeTest.date };

  return (
    <section aria-labelledby="glance-title" className="surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="glance-title" className="flex items-center gap-2 text-base font-semibold">
            <BarChart3 className="size-4 text-blue" aria-hidden /> Class at a glance
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Averages are counted from each student&apos;s remembered scores, not written by the AI.</p>
        </div>
        {tests.length > 0 && (
          <div role="group" aria-label="Which test" className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">
            {tests.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === activeTest?.id}
                onClick={() => setTestId(t.id)}
                className={cn(
                  "min-h-9 whitespace-nowrap rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground",
                  t.id === activeTest?.id && "bg-primary text-primary-foreground hover:text-primary-foreground",
                )}
              >
                {t.label.replace(" Math Test", "")}
              </button>
            ))}
          </div>
        )}
      </div>

      {!memory ? (
        <p className="mt-5 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">Memory is off: Cubby has no past scores to chart. 0 students named.</p>
      ) : !pages ? (
        <p className="mt-5 text-sm text-muted-foreground">Recalling every student&apos;s scores…</p>
      ) : !bars.length ? (
        <p className="mt-5 text-sm text-muted-foreground">Nothing remembered about this class yet.</p>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Average by skill, lowest first */}
          <div className="min-w-0">
            <p className="eyebrow mb-3">Average by skill · lowest first</p>
            <ul className="space-y-2.5">
              {bars.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => setSkillId(b.id === skillId ? null : b.id)}
                    aria-pressed={b.id === skillId}
                    className={cn("group/tip relative block w-full rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-muted", b.id === skillId && "bg-muted")}
                  >
                    <span className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium">{b.name}</span>
                      <span className="whitespace-nowrap tabular-nums">
                        <span className="font-semibold">{b.avg.toFixed(1)}</span>
                        <span className="text-muted-foreground">/{b.total}</span>
                        <span className={cn("ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold", LEVEL_CELL[b.level])}>{LEVEL_WORD[b.level]}</span>
                      </span>
                    </span>
                    <span className="mt-1.5 block h-3 overflow-hidden rounded-full bg-muted">
                      <span
                        className={cn("hatch block h-full rounded-full transition-[width] duration-500 ease-out", LEVEL_BAR[b.level])}
                        style={{ width: `${(b.avg / b.total) * 100}%`, ["--hatch" as string]: `var(--level-${b.level === "not_tested" ? "none" : b.level})` }}
                      />
                    </span>
                    <Tip>
                      Average {b.avg.toFixed(1)} of {b.total}. {b.below} of {b.count} students below 5.
                      <span className="mt-1 block text-xs text-blue">Click to see who</span>
                    </Tip>
                  </button>
                </li>
              ))}
            </ul>
            {picked && (
              <div className="mt-4 rounded-xl bg-muted/70 p-3">
                <p className="text-sm font-semibold">{picked.name} · {activeTest?.label}</p>
                <ul className="mt-2 grid grid-cols-2 gap-1.5">
                  {rows
                    .map((r) => ({ s: r.student, c: r.cells.get(picked.id) }))
                    .filter((x) => x.c)
                    .sort((a, b) => a.c!.correct - b.c!.correct)
                    .map(({ s, c }) => (
                      <li key={s.id}>
                        <Link href={`/students/${s.id}`} className="flex min-h-9 items-center justify-between rounded-lg bg-card px-3 text-sm hover:bg-accent/50">
                          <span>{s.name}</span>
                          <span className={cn("rounded-full px-2 text-xs font-semibold tabular-nums", LEVEL_CELL[c!.level])}>{c!.correct}/{c!.total}</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>

          {/* Heatmap: students by skills */}
          <div className="min-w-0">
            <p className="eyebrow mb-3">Every student, every skill · click a score to open that test</p>
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-1 text-sm">
                <thead>
                  <tr>
                    <th className="px-2 text-left text-xs font-medium text-muted-foreground">Student</th>
                    {skills.map((s) => (
                      <th key={s.id} className="px-1 text-center text-[11px] font-medium leading-tight text-muted-foreground">{s.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.student.id}>
                      <th scope="row" className="px-2 text-left font-medium">
                        <Link href={`/students/${r.student.id}`} className="hover:underline">{r.student.name}</Link>
                      </th>
                      {skills.map((s) => {
                        const c = r.cells.get(s.id);
                        if (!c) return <td key={s.id} className="rounded-lg bg-level-none-bg text-center text-xs text-level-none">–</td>;
                        return (
                          <td key={s.id} className="p-0">
                            <button
                              type="button"
                              onClick={() => testSource && openSource(testSource, r.student)}
                              className={cn("flex min-h-11 w-full flex-col items-center justify-center rounded-lg px-1 transition-transform duration-150 hover:scale-[1.04]", LEVEL_CELL[c.level], s.id === skillId && "ring-2 ring-foreground/30")}
                              aria-label={`${r.student.name}, ${s.name}: ${c.correct} of ${c.total}, ${LEVEL_WORD[c.level]}. Open the test.`}
                            >
                              <span className="font-semibold tabular-nums">{c.correct}/{c.total}</span>
                              <span className="text-[10px] font-medium">{LEVEL_WORD[c.level]}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {testSource && (
              <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                From memory: <SourceChip source={testSource} />
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
