"use client";

import type { Level, StudentPage } from "@/lib/contract";
import { cn } from "@/lib/utils";

const LEVEL_COLOR: Record<Level, string> = {
  strong: "var(--level-strong)",
  shaky: "var(--level-shaky)",
  gap: "var(--level-gap)",
  not_tested: "var(--level-none)",
};
const LEVEL_TEXT: Record<Level, string> = { strong: "Strong", shaky: "Shaky", gap: "Gap", not_tested: "Not tested" };

/**
 * Skills across the years, one small bar chart per skill.
 * Bar height = score on that test; the latest test is solid, earlier ones hatched.
 * Every number comes from the student page response (Cognee recall).
 */
export function SkillJourney({ data }: { data: StudentPage }) {
  const tests = data.tests;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {data.skills.map((row) => {
        const scored = row.cells.filter((c) => c.score);
        const first = scored[0]?.score;
        const last = scored[scored.length - 1];
        const delta = first && last?.score && scored.length > 1 ? last.score.correct - first.correct : null;
        return (
          <div key={row.skill.id} className="rounded-2xl border border-white/80 bg-background/60 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[15px] font-semibold">{row.skill.name}</p>
                <p className="text-xs text-muted-foreground">
                  {last ? `${LEVEL_TEXT[last.level]} now` : "Not tested yet"}
                  {delta !== null && delta !== 0 && (
                    <span className={cn("ml-1.5 font-semibold", delta > 0 ? "text-level-strong" : "text-level-gap")}>
                      {delta > 0 ? "▲" : "▼"} {Math.abs(delta)} since {tests.find((t) => t.id === scored[0].test_id)?.label}
                    </span>
                  )}
                </p>
              </div>
              {last?.score && (
                <p className="display text-[28px] leading-none tabular-nums">
                  {last.score.correct}
                  <span className="text-base text-muted-foreground">/{last.score.total}</span>
                </p>
              )}
            </div>

            <div className="mt-4 flex h-28 items-end gap-2" role="img" aria-label={`${row.skill.name} over time: ${row.cells.map((c) => `${tests.find((t) => t.id === c.test_id)?.label} ${c.score ? `${c.score.correct} of ${c.score.total}` : "not tested"}`).join(", ")}`}>
              {tests.map((t, i) => {
                const cell = row.cells.find((c) => c.test_id === t.id);
                const pct = cell?.score ? Math.max(6, (cell.score.correct / cell.score.total) * 100) : 0;
                const isLast = cell && cell === last;
                return (
                  <div key={t.id} className="flex h-full flex-1 flex-col justify-end">
                    {cell?.score ? (
                      <div
                        className={cn("relative rounded-t-md", isLast ? "solid-fill" : "hatch")}
                        style={{ height: `${pct}%`, ["--hatch" as string]: LEVEL_COLOR[cell.level], animation: `rise 500ms var(--ease-out-soft) ${i * 80}ms both` }}
                      >
                        {row.first_gap_test_id === t.id && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold text-level-gap shadow-[var(--shadow-card)]">
                            slipped
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="h-1.5 rounded-full bg-muted" />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex gap-2 border-t pt-2">
              {tests.map((t) => {
                const cell = row.cells.find((c) => c.test_id === t.id);
                return (
                  <div key={t.id} className="flex-1 text-[10px] leading-tight text-muted-foreground">
                    <span className="block font-medium text-foreground/70">{t.label.replace(/ Math Test$/, "")}</span>
                    {cell?.score ? `${cell.score.correct}/${cell.score.total}` : "—"}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
