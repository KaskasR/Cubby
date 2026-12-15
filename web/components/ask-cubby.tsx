"use client";

import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

import { AnswerText, ErrorBox, SourceChip, Working } from "@/components/memory-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAppState } from "@/lib/app-state";
import type { AskResponse, Source } from "@/lib/contract";

const DATASET_LABEL: Record<string, { label: string; kind: Source["kind"] }> = {
  student_tests: { label: "Past tests", kind: "test" },
  teacher_notes: { label: "Teacher notes", kind: "note" },
  skill_map: { label: "Skill map", kind: "skill_map" },
  syllabus: { label: "Syllabus", kind: "syllabus" },
  teaching_results: { label: "What we tried", kind: "result" },
  build_history: { label: "How Cubby was built", kind: "checkpoint" },
};

function toSource(dataset: string, file: string): Source {
  const known = DATASET_LABEL[dataset];
  return { dataset, kind: known?.kind ?? "test", label: known?.label ?? file };
}

export function AskCubby() {
  const { memory, setLookups } = useAppState();
  const [question, setQuestion] = useState("Which students will need help with fractions, and why?");
  const [result, setResult] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask(e?: React.FormEvent) {
    e?.preventDefault();
    if (!memory) {
      // Memory off means no Cognee calls at all.
      setResult(null);
      setLookups(0);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.ask(question);
      setResult(res);
      setLookups(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="surface overflow-hidden" aria-labelledby="ask-title">
      <div className="ask-glow space-y-3 p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="size-5 text-blue" aria-hidden />
        <h2 id="ask-title" className="text-[17px] font-medium text-foreground/80">What would you like to know about your class?</h2>
      </div>
      <form onSubmit={ask} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          aria-label="Your question"
          className="h-12 flex-1 rounded-xl border-white bg-card text-[15px] shadow-[var(--shadow-card)]"
        />
        <Button type="submit" className="group h-12 rounded-xl px-6" disabled={loading || !question.trim()}>
          {loading ? "Recalling…" : "Ask"}
          {!loading && <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />}
        </Button>
      </form>
      </div>
      <div className="space-y-3 px-6 pb-6 empty:hidden">
      {!memory && (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          Memory is off, so Cubby can&apos;t look anything up about your students.
        </p>
      )}
      {loading && <Working label="Looking through past tests and teacher notes…" />}
      {error && <ErrorBox message={error} onRetry={() => ask()} />}

      {result && (
        <div className="animate-rise space-y-3 pt-4">
          <AnswerText text={result.answer} className="max-w-[68ch] text-[15px] leading-relaxed text-foreground" />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">From memory:</span>
            {[...new Map(result.memory.map((m) => [m.dataset, m])).values()].map((m) => (
              <SourceChip key={m.dataset} source={toSource(m.dataset, m.source)} />
            ))}
          </div>
          {result.memory.length > 1 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                What each source said ({result.memory.length})
              </summary>
              <ul className="mt-2 space-y-2">
                {result.memory.map((m, i) => (
                  <li key={i} className="rounded-lg border bg-background p-3">
                    <p className="mb-1 text-xs text-muted-foreground">
                      {DATASET_LABEL[m.dataset]?.label ?? m.dataset} · <span className="font-mono">{m.dataset}</span> · {m.source}
                    </p>
                    <p>{m.text}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
      </div>
    </section>
  );
}
