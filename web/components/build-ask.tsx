"use client";

import { useEffect, useRef, useState } from "react";
import { GitCommitHorizontal } from "lucide-react";

import { AnswerText, ErrorBox, MockBadge, SourceList, Working } from "@/components/memory-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAppState } from "@/lib/app-state";
import type { BuildAskResponse } from "@/lib/contract";

/** Answers questions about how Cubby was built, from the build_history dataset (an Entire checkpoint). */
export function BuildAsk() {
  const { memory, setLookups } = useAppState();
  const [question, setQuestion] = useState("What decision did the team make while building Cubby, and why?");
  const [result, setResult] = useState<BuildAskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  // The "How it was built" menu link jumps here; open the box when it does.
  useEffect(() => {
    const openIfTargeted = () => {
      if (window.location.hash === "#build-title" && detailsRef.current) detailsRef.current.open = true;
    };
    openIfTargeted();
    window.addEventListener("hashchange", openIfTargeted);
    return () => window.removeEventListener("hashchange", openIfTargeted);
  }, []);

  async function ask(e?: React.FormEvent) {
    e?.preventDefault();
    if (!memory) {
      // Memory off means no Cognee calls at all.
      setResult(null);
      setLookups(0);
      setError("Memory is off, so Cubby can't recall how it was built.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.buildAsk(question);
      setResult(res);
      setLookups(res.memory.lookups);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <details ref={detailsRef} className="surface group p-6">
      <summary id="build-title" className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-2 text-[17px] font-semibold">
        <GitCommitHorizontal className="size-4 text-primary" aria-hidden />
        How was Cubby built?
        <span className="text-sm font-normal text-muted-foreground">Ask about a decision we made</span>
        <MockBadge mock={result?.mock} />
      </summary>
      <form onSubmit={ask} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Input value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="Question about how Cubby was built" className="h-11 flex-1 bg-background" />
        <Button type="submit" variant="outline" className="h-11 px-5" disabled={loading || !question.trim()}>
          {loading ? "Recalling…" : "Ask"}
        </Button>
      </form>
      <div className="mt-3 space-y-3">
        {loading && <Working label="Looking through Cubby's build history…" />}
        {error && <ErrorBox message={error} onRetry={() => ask()} />}
        {result && (
          <div className="animate-rise space-y-2">
            <AnswerText text={result.answer} className="max-w-[68ch] text-[15px] leading-relaxed" />
            <SourceList sources={result.sources.filter((s, i, all) => all.findIndex((o) => o.dataset === s.dataset) === i)} />
          </div>
        )}
      </div>
    </details>
  );
}
