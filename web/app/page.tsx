"use client";

import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";

import { AskCubby } from "@/components/ask-cubby";
import { BuildAsk } from "@/components/build-ask";
import { ClassInsights } from "@/components/class-insights";
import { ClassList } from "@/components/class-list";
import { ExamCheck } from "@/components/exam-check";
import { MockBadge } from "@/components/memory-ui";
import { PlanSection } from "@/components/plan-section";
import { QuickNote } from "@/components/quick-note";
import { api } from "@/lib/api";
import { teacherName, useAppState } from "@/lib/app-state";
import type { ClassResponse, Health } from "@/lib/contract";

export default function MyClass() {
  const { teacher, memory, resetCount, plan } = useAppState();
  const [roster, setRoster] = useState<ClassResponse | null>(null);
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    let live = true;
    api
      .classRoster(memory)
      .then((r) => live && setRoster(r))
      .catch(() => live && setRoster(null));
    api
      .health()
      .then((h) => live && setHealth(h))
      .catch(() => live && setHealth(null));
    return () => {
      live = false;
    };
  }, [memory, resetCount]);

  const students = roster?.students ?? [];
  // Stats come only from live responses; nothing here is hard-coded.
  const flagged = plan?.memory.enabled ? new Set(plan.units.flatMap((u) => u.needs_help.map((n) => n.student.id))).size : null;
  const sources = health?.datasets.length ?? null;

  return (
    <div className="space-y-6">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <p className="eyebrow">{roster?.class_name ?? "Room 4"} · {teacherName(teacher)}</p>
            <MockBadge mock={roster?.mock} />
          </div>
          <h1 className="display text-[56px] leading-[0.95] text-foreground sm:text-[72px]">My class</h1>
        </div>
        <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">
          Every past test and teacher note, carried forward, so nobody starts from zero.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-[1fr_1fr_1.2fr]">
        <Stat label="Students" value={memory ? students.length || "—" : "—"} note={memory ? "remembered from past years" : "memory is off"} />
        <Stat
          label="Need help this year"
          value={flagged ?? "—"}
          note={flagged === null ? "upload a syllabus to plan" : "students flagged across units"}
        />
        <div className="insight-card relative overflow-hidden rounded-[1.75rem] p-6 text-white shadow-[var(--shadow-card)]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[13px] backdrop-blur">
            <Lightbulb className="size-3.5" aria-hidden /> Memory
          </span>
          <p className="display mt-6 text-[64px] leading-none">{memory && sources !== null ? sources : 0}</p>
          <p className="mt-1 text-sm text-white/85">{memory ? "sources Cubby can recall" : "memory is off"}</p>
        </div>
      </div>

      <AskCubby />
      <ClassInsights students={students} />
      <PlanSection />
      <div className="grid gap-6 lg:grid-cols-2">
        <QuickNote students={students} />
        <ClassList students={students} />
      </div>
      <ExamCheck />
      <BuildAsk />
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: number | string; note: string }) {
  return (
    <div className="surface flex flex-col justify-between p-6">
      <p className="text-[17px] font-semibold">{label}</p>
      <div className="mt-8">
        <p className="display text-[64px] leading-none tabular-nums">{value}</p>
        <p className="mt-2 text-sm text-muted-foreground">{note}</p>
      </div>
    </div>
  );
}
