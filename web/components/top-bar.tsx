"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";

import { CubbyLogo } from "@/components/cubby-logo";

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
    <header className="z-30 bg-background/80 backdrop-blur-md md:sticky md:top-0">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
        <Link href="/" className="flex min-h-11 items-center rounded-md" aria-label="Cubby home">
          <CubbyLogo />
        </Link>

        {/* Only the nav reads the URL, so only it sits in a Suspense boundary (Next 16 rule); the switches hydrate normally. */}
        <Suspense fallback={<div className="order-last h-11 w-full xl:order-none xl:w-auto xl:flex-1" />}>
          <NavPills />
        </Suspense>

        <div className="ml-auto flex flex-wrap items-center gap-2 xl:ml-0">
          <div role="group" aria-label="Who is using Cubby" className="flex rounded-xl bg-card p-1 shadow-[var(--shadow-card)]">
            {TEACHERS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={teacher === t.id}
                onClick={() => setTeacher(t.id)}
                className={cn(
                  "min-h-9 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-150",
                  teacher === t.id && "bg-primary text-primary-foreground",
                )}
              >
                <span className="whitespace-nowrap">{t.name}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={memory}
            onClick={() => setMemory(!memory)}
            className="flex min-h-11 items-center gap-2.5 rounded-xl bg-card px-3 text-sm font-medium shadow-[var(--shadow-card)]"
          >
            <span className={cn("relative inline-flex h-6 w-10 items-center rounded-full transition-colors duration-200", memory ? "bg-blue" : "bg-input")}>
              <span
                className={cn(
                  "inline-block size-5 rounded-full bg-white shadow transition-transform duration-200 [transition-timing-function:var(--ease-out-soft)]",
                  memory ? "translate-x-[18px]" : "translate-x-0.5",
                )}
              />
            </span>
            <span>
              Memory {memory ? "on" : "off"}
              <span className="block text-[11px] font-normal tabular-nums text-muted-foreground" aria-live="polite">
                {!memory ? "0 lookups" : lookups === null ? "ready" : `${lookups} lookup${lookups === 1 ? "" : "s"}`}
              </span>
            </span>
          </button>

          {confirming ? (
            <div className="flex items-center gap-2 rounded-xl bg-card px-2 py-1 shadow-[var(--shadow-card)]">
              <span className="text-sm text-muted-foreground">Back to the starting data?</span>
              <Button size="sm" variant="destructive" className="min-h-9" onClick={reset} disabled={resetting}>
                {resetting ? "Restoring memory…" : "Reset"}
              </Button>
              <Button size="sm" variant="ghost" className="min-h-9" onClick={() => setConfirming(false)} disabled={resetting}>
                Cancel
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex min-h-11 items-center gap-1.5 rounded-xl bg-card px-3 text-sm font-medium shadow-[var(--shadow-card)]"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Reset
            </button>
          )}
        </div>
      </div>
      {resetError && <p role="alert" className="mx-auto max-w-6xl px-6 pb-2 text-sm text-destructive">{resetError}</p>}
    </header>
  );
}

function NavPills() {
  const path = usePathname();
  const NAV = [
    { href: "/", label: "My class", active: path === "/" },
    { href: "/#plan-title", label: "Plan", active: false },
    { href: "/#class-title", label: "Students", active: path.startsWith("/students") },
    { href: "/#exam-title", label: "Did it help?", active: false },
    { href: "/#build-title", label: "How it was built", active: false },
  ];
  return (
    <nav aria-label="Main" className="order-last -mx-1 flex w-full items-center gap-0.5 overflow-x-auto px-1 xl:order-none xl:mx-0 xl:w-auto xl:flex-1 xl:justify-center xl:overflow-visible">
      {NAV.map((n) => (
        <Link
          key={n.label}
          href={n.href}
          onClick={() => {
            // Opening a collapsed section: the build box is a <details>.
            if (n.href === "/#build-title") requestAnimationFrame(() => document.getElementById("build-title")?.closest("details")?.setAttribute("open", ""));
          }}
          aria-current={n.active ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center whitespace-nowrap rounded-xl px-3.5 text-[15px] font-medium text-foreground/80 transition-colors duration-150 hover:text-foreground",
            n.active && "bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_oklch(0_0_0/45%)] hover:text-primary-foreground",
          )}
        >
          {n.label}
        </Link>
      ))}
    </nav>
  );
}
