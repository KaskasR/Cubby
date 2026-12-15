"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { ExamResponse, PlanResponse, TeacherId } from "./contract";

export const TEACHERS: { id: TeacherId; name: string; grade: string }[] = [
  { id: "rivera", name: "Ms. Rivera", grade: "Grade 3" },
  { id: "chen", name: "Mr. Chen", grade: "Grade 4" },
];

type AppState = {
  teacher: TeacherId;
  setTeacher: (t: TeacherId) => void;
  memory: boolean;
  setMemory: (on: boolean) => void;
  /** Cognee lookups behind the most recent answer on screen (0 when memory is off). */
  lookups: number | null;
  setLookups: (n: number | null) => void;
  plan: PlanResponse | null;
  setPlan: (p: PlanResponse | null) => void;
  exam: ExamResponse | null;
  setExam: (e: ExamResponse | null) => void;
  /** Bumped on Reset so screens reload from memory. */
  resetCount: number;
  afterReset: () => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [teacher, setTeacherState] = useState<TeacherId>("rivera");
  const [memory, setMemoryState] = useState(true);
  const [lookups, setLookups] = useState<number | null>(null);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [exam, setExam] = useState<ExamResponse | null>(null);
  const [resetCount, setResetCount] = useState(0);

  // The teacher and memory switch survive a page reload (not secrets; UI preferences only).
  useEffect(() => {
    const t = localStorage.getItem("cubby.teacher");
    const m = localStorage.getItem("cubby.memory");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage after mount
    if (t === "rivera" || t === "chen") setTeacherState(t);
    if (m === "on" || m === "off") setMemoryState(m === "on");
  }, []);

  const setTeacher = useCallback((t: TeacherId) => {
    setTeacherState(t);
    localStorage.setItem("cubby.teacher", t);
  }, []);
  const setMemory = useCallback((on: boolean) => {
    setMemoryState(on);
    localStorage.setItem("cubby.memory", on ? "on" : "off");
    setLookups(on ? null : 0);
  }, []);
  const afterReset = useCallback(() => {
    setPlan(null);
    setExam(null);
    setLookups(null);
    setResetCount((n) => n + 1);
  }, []);

  const value = useMemo(
    () => ({ teacher, setTeacher, memory, setMemory, lookups, setLookups, plan, setPlan, exam, setExam, resetCount, afterReset }),
    [teacher, setTeacher, memory, setMemory, lookups, plan, exam, resetCount, afterReset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppState must be used inside AppStateProvider");
  return v;
}

export const teacherName = (id: TeacherId) => TEACHERS.find((t) => t.id === id)?.name ?? id;
