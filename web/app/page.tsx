"use client";

import { AskCubby } from "@/components/ask-cubby";
import { teacherName, useAppState } from "@/lib/app-state";

export default function MyClass() {
  const { teacher } = useAppState();
  return (
    <div className="space-y-10">
      <header className="animate-rise max-w-2xl space-y-3">
        <p className="eyebrow">My class · Room 4</p>
        <h1 className="text-[34px] font-semibold leading-[1.1] text-foreground sm:text-[40px]">
          Hi {teacherName(teacher)}. Here&apos;s what Cubby remembers about your students.
        </h1>
        <p className="text-[17px] leading-relaxed text-muted-foreground">
          Every past test and teacher note, carried forward, so nobody starts from zero.
        </p>
      </header>
      <AskCubby />
    </div>
  );
}
