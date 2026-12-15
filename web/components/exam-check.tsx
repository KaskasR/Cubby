"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ClipboardCheck, Upload } from "lucide-react";

import { AgentTag, ErrorBox, LevelBadge, MockBadge, Working } from "@/components/memory-ui";
import { SuggestionCard } from "@/components/suggestion-card";
import { api } from "@/lib/api";
import { useAppState } from "@/lib/app-state";
import type { CheckRow, Suggestion } from "@/lib/contract";
import { cn } from "@/lib/utils";

const RESULT_TEXT: Record<CheckRow["result"], string> = {
  improved: "Improved",
  no_change: "No change",
  not_enough_data: "Not enough data",
};

/** "Did it help?": upload an exam, compare against what was tried, and get a new plan where it didn't work. */
export function ExamCheck() {
  const { memory, teacher, exam, setExam, setLookups } = useAppState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [deciding, setDeciding] = useState(false);

  async function run(f: File | null = file) {
    if (!f) return;
    setLoading(true);
    setError(null);
    setExam(null);
    try {
      const res = await api.exam(f, memory);
      setExam(res);
      setLookups(res.memory.lookups);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't check that exam. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  async function decide(s: Suggestion, decision: "approve" | "reject") {
    if (!exam) return;
    setDeciding(true);
    try {
      const res = await api.decide(s.id, teacher, decision);
      setExam({
        ...exam,
        rows: exam.rows.map((r) => (r.new_suggestion?.id === s.id ? { ...r, new_suggestion: res.suggestion } : r)),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't save. Please retry.");
    } finally {
      setDeciding(false);
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="exam-title">
      <div className="surface space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <ClipboardCheck className="size-4 text-primary" aria-hidden />
          <h2 id="exam-title" className="text-base font-semibold">Did it help?</h2>
          {exam && <AgentTag agent={exam.agent} />}
          <MockBadge mock={exam?.mock} />
        </div>
        <p className="max-w-[68ch] text-sm text-muted-foreground">
          Upload a unit exam. Cubby compares each student against what you approved, and plans again where it didn&apos;t work.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".md,.txt,.pdf,text/plain,text/markdown,application/pdf"
            className="sr-only"
            id="exam-file"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setFile(f);
              if (f) run(f);
            }}
          />
          <label
            htmlFor="exam-file"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
            className="lift inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border bg-card px-5 text-sm font-medium"
          >
            <Upload className="size-4" aria-hidden /> {file ? "Choose another exam" : "Upload exam"}
          </label>
          {file && <span className="text-sm text-muted-foreground">{file.name}</span>}
        </div>
        {loading && <Working label="Checker is comparing before and after for every student…" />}
        {error && <ErrorBox message={error} onRetry={() => run()} />}
      </div>

      {exam && (
        <div className="surface animate-rise overflow-hidden">
          <div className="p-6 pb-2">
            <p className="eyebrow">{exam.exam.label} · {exam.exam.date}</p>
          </div>
          {exam.rows.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground">
              {memory ? "Nothing to compare yet." : "Memory is off, so Cubby has nothing to compare against."}
            </p>
          ) : (
            <ul className="divide-y">
              {exam.rows.map((r) => (
                <li key={`${r.student.id}-${r.skill.id}`} className="grid gap-4 px-6 py-5 md:grid-cols-[12rem_1fr]">
                  <div className="space-y-1.5">
                    <Link href={`/students/${r.student.id}`} className="text-[15px] font-semibold text-primary hover:underline">
                      {r.student.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{r.skill.name}</p>
                    <div className="flex items-center gap-1.5">
                      <LevelBadge level={r.before_level} score={r.before} />
                      <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
                      <LevelBadge level={r.after_level} score={r.after} />
                    </div>
                    <p
                      className={cn(
                        "text-sm font-semibold",
                        r.result === "improved" ? "text-level-strong" : r.result === "no_change" ? "text-level-gap" : "text-muted-foreground",
                      )}
                    >
                      {RESULT_TEXT[r.result]}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {r.tried && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">We tried: </span>
                        {r.tried.text}
                      </p>
                    )}
                    {r.new_suggestion && (
                      <div className="rounded-lg border border-primary/25 bg-accent/40 p-4">
                        <p className="eyebrow mb-2">New plan</p>
                        <SuggestionCard s={r.new_suggestion} deciding={deciding} onDecide={decide} />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
