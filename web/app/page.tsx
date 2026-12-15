"use client";

import { useEffect, useState } from "react";

import { AskCubby } from "@/components/ask-cubby";
import { BuildAsk } from "@/components/build-ask";
import { ExamCheck } from "@/components/exam-check";
import { ClassList } from "@/components/class-list";
import { MockBadge } from "@/components/memory-ui";
import { PlanSection } from "@/components/plan-section";
import { QuickNote } from "@/components/quick-note";
import { api } from "@/lib/api";
import { teacherName, useAppState } from "@/lib/app-state";
import type { ClassResponse } from "@/lib/contract";

export default function MyClass() {
  const { teacher, memory, resetCount } = useAppState();
  const [roster, setRoster] = useState<ClassResponse | null>(null);

  useEffect(() => {
    let live = true;
    api
      .classRoster(memory)
      .then((r) => live && setRoster(r))
      .catch(() => live && setRoster(null));
    return () => {
      live = false;
    };
  }, [memory, resetCount]);

  const students = roster?.students ?? [];
  return (
    <div className="space-y-10">
      <header className="animate-rise max-w-2xl space-y-3">
        <div className="flex items-center gap-2">
          <p className="eyebrow">My class · {roster?.class_name ?? "Room 4"}</p>
          <MockBadge mock={roster?.mock} />
        </div>
        <h1 className="text-[34px] font-semibold leading-[1.1] text-foreground sm:text-[40px]">
          Hi {teacherName(teacher)}. Here&apos;s what Cubby remembers about your students.
        </h1>
        <p className="text-[17px] leading-relaxed text-muted-foreground">
          Every past test and teacher note, carried forward, so nobody starts from zero.
        </p>
      </header>
      <PlanSection />
      <AskCubby />
      <QuickNote students={students} />
      <ClassList students={students} />
      <ExamCheck />
      <BuildAsk />
    </div>
  );
}
