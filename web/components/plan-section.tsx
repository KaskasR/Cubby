"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CalendarRange, Upload } from "lucide-react";

import { AgentTag, ErrorBox, LevelBadge, MockBadge, SourceList, Working } from "@/components/memory-ui";
import { SuggestionCard } from "@/components/suggestion-card";
import { WhyPath } from "@/components/why-path";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAppState } from "@/lib/app-state";
import type { Suggestion, Unit } from "@/lib/contract";

export function PlanSection() {
  const { memory, teacher, plan, setPlan, setLookups } = useAppState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deciding, setDeciding] = useState(false);

  async function run(f: File | null = file) {
    if (!f) return;
    setLoading(true);
    setError(null);
    setPlan(null);
    try {
      const res = await api.plan(f, memory);
      setPlan(res);
      setLookups(res.memory.lookups);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't plan from that file. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  async function decide(s: Suggestion, decision: "approve" | "reject") {
    if (!plan) return;
    setDeciding(true);
    try {
      const res = await api.decide(s.id, teacher, decision);
      setPlan({
        ...plan,
        units: plan.units.map((u) => ({
          ...u,
          needs_help: u.needs_help.map((n) => (n.suggestion?.id === s.id ? { ...n, suggestion: res.suggestion } : n)),
        })),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't save. Please retry.");
    } finally {
      setDeciding(false);
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="plan-title">
      <div className="surface space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarRange className="size-4 text-primary" aria-hidden />
          <h2 id="plan-title" className="text-base font-semibold">Plan the year from your syllabus</h2>
          {plan && <AgentTag agent={plan.agent} />}
          <MockBadge mock={plan?.mock} />
        </div>
        <p className="max-w-[68ch] text-sm text-muted-foreground">
          Upload this year&apos;s syllabus. For each unit, Cubby checks the skills it builds on against every student&apos;s past tests and notes.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".md,.txt,.pdf,text/plain,text/markdown,application/pdf"
            className="sr-only"
            id="syllabus-file"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setFile(f);
              if (f) run(f);
            }}
          />
          <label
            htmlFor="syllabus-file"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="lift inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            <Upload className="size-4" aria-hidden /> {file ? "Choose another syllabus" : "Upload syllabus"}
          </label>
          {file && <span className="text-sm text-muted-foreground">{file.name}</span>}
          {file && !loading && (
            <Button variant="ghost" className="h-11" onClick={() => run()}>
              Plan again {memory ? "" : "(memory off)"}
            </Button>
          )}
        </div>
        {loading && <Working label={memory ? "Planner is checking every unit against past tests, notes and the skill map…" : "Reading the syllabus…"} />}
        {error && <ErrorBox message={error} onRetry={() => run()} />}
      </div>

      {plan && !memory && plan.memory.lookups === 0 && (
        <div className="surface animate-rise space-y-3 p-6">
          <p className="eyebrow">Without memory</p>
          <h3 className="text-base font-semibold">Generic advice only</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {plan.generic_advice.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">Turn memory on and plan again to see which students need help, and why.</p>
        </div>
      )}

      {plan && plan.memory.enabled && (
        <ol className="space-y-4">
          {plan.units.map((u, i) => (
            <UnitRow key={u.id} unit={u} index={i} deciding={deciding} onDecide={decide} />
          ))}
        </ol>
      )}
    </section>
  );
}

function UnitRow({
  unit,
  index,
  deciding,
  onDecide,
}: {
  unit: Unit;
  index: number;
  deciding: boolean;
  onDecide: (s: Suggestion, d: "approve" | "reject") => void;
}) {
  return (
    <li className="surface animate-rise space-y-4 p-6" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">{unit.name}</h3>
        {unit.builds_on.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Builds on <span className="font-medium text-foreground">{unit.builds_on.map((s) => s.name).join(" and ")}</span>
          </p>
        )}
      </div>

      {unit.needs_help.length === 0 ? (
        <p className="rounded-lg bg-level-strong-bg px-3 py-2 text-sm text-level-strong">{unit.message ?? "Nobody needs extra help for this unit."}</p>
      ) : (
        <ul className="divide-y">
          {unit.needs_help.map((n) => (
            <li key={n.student.id} className="grid gap-4 py-4 first:pt-0 last:pb-0 md:grid-cols-[12rem_1fr]">
              <div className="space-y-2">
                <Link href={`/students/${n.student.id}`} className="text-[15px] font-semibold text-primary hover:underline">
                  {n.student.name}
                </Link>
                <div className="flex flex-wrap gap-1">
                  {n.skills.map((s) => (
                    <span key={s.skill.id} className="flex items-center gap-1 text-xs text-muted-foreground">
                      {s.skill.name} <LevelBadge level={s.level} score={s.score} />
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm">{n.reason}</p>
                <SourceList sources={n.sources} />
                <WhyPath
                  unitName={unit.name}
                  student={n.student.name}
                  skills={n.skills}
                  sources={[...n.sources, ...(n.suggestion?.sources ?? [])]}
                />
                {n.suggestion && (
                  <div className="rounded-lg border bg-background p-4">
                    <SuggestionCard s={n.suggestion} deciding={deciding} onDecide={onDecide} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {unit.already_strong.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Already strong: <span className="text-foreground">{unit.already_strong.map((s) => s.name).join(", ")}</span>
        </p>
      )}
    </li>
  );
}
