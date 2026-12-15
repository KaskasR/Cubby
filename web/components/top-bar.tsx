"use client";

import Link from "next/link";
import { useState } from "react";
import { Brain, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { TEACHERS, useAppState } from "@/lib/app-state";
import { cn } from "@/lib/utils";

export function TopBar() {
  const { teacher, setTeacher, memory, setMemory, lookups, afterReset } = useAppState();
  const [confirming, setConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  async function reset() {
    setResetting(true);
    setResetError(null);
    try {
      await api.reset();
      // The backend restarts to restore its snapshot (~15 s). Wait until it answers again.
      const deadline = Date.now() + 90_000;
      for (;;) {
        await new Promise((r) => setTimeout(r, 2000));
        try {
          await api.health();
          break;
        } catch {
          if (Date.now() > deadline) throw new Error("Cubby is taking a while to come back. Refresh the page in a moment.");
        }
      }
      afterReset();
      setConfirming(false);
    } catch (e) {
      setResetError(e instanceof Error ? e.message : "Reset failed. Please retry.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <header className="z-30 md:sticky md:top-0 border-b border-border/70 bg-background/75 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
        <Link href="/" className="flex min-h-11 items-center gap-2 rounded-md text-foreground">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-[var(--shadow-card)]">
            <Brain className="size-4.5" aria-hidden />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">Cubby</span>
          <span className="hidden text-sm text-muted-foreground sm:inline">· Room 4</span>
        </Link>

        <div role="group" aria-label="Who is using Cubby" className="flex rounded-lg border bg-muted/60 p-1">
          {TEACHERS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={teacher === t.id}
              onClick={() => setTeacher(t.id)}
              className={cn(
                "min-h-9 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150",
                teacher === t.id && "bg-card text-foreground shadow-[var(--shadow-card)]",
              )}
            >
              {t.name} <span className="hidden font-normal text-muted-foreground md:inline">· {t.grade}</span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={memory}
            onClick={() => setMemory(!memory)}
            className="group flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-medium"
          >
            <span
              className={cn(
                "relative inline-flex h-6 w-10 items-center rounded-full transition-colors duration-200",
                memory ? "bg-primary" : "bg-input",
              )}
            >
              <span
                className={cn(
                  "inline-block size-5 rounded-full bg-white shadow transition-transform duration-200 [transition-timing-function:var(--ease-out-soft)]",
                  memory ? "translate-x-[18px]" : "translate-x-0.5",
                )}
              />
            </span>
            Memory {memory ? "on" : "off"}
          </button>
          <span className="min-w-[8.5rem] text-xs tabular-nums text-muted-foreground" aria-live="polite">
            {!memory ? "0 memory lookups" : lookups === null ? "Memory ready" : `${lookups} memory lookup${lookups === 1 ? "" : "s"}`}
          </span>

          {confirming ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Back to the starting data?</span>
              <Button size="sm" variant="destructive" className="min-h-9" onClick={reset} disabled={resetting}>
                {resetting ? "Restoring memory…" : "Reset"}
              </Button>
              <Button size="sm" variant="ghost" className="min-h-9" onClick={() => setConfirming(false)} disabled={resetting}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="outline" className="min-h-9" onClick={() => setConfirming(true)}>
              <RotateCcw className="size-3.5" aria-hidden /> Reset
            </Button>
          )}
        </div>
      </div>
      {resetError && <p role="alert" className="mx-auto max-w-6xl px-6 pb-2 text-sm text-destructive">{resetError}</p>}
    </header>
  );
}
