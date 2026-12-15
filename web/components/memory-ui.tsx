"use client";

import { AlertCircle, BookOpen, Bot, FileText, GitCommitHorizontal, Map, MessageSquareText, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AgentName, Level, Score, Source } from "@/lib/contract";
import { useOpenSource } from "@/components/source-viewer";
import { cn } from "@/lib/utils";

const KIND_ICON = {
  test: FileText,
  exam: FileText,
  note: MessageSquareText,
  skill_map: Map,
  syllabus: BookOpen,
  result: FileText,
  checkpoint: GitCommitHorizontal,
} as const;

/** A clean hover card: appears instantly on hover or keyboard focus. Wrap the trigger in an element with the `group/tip` class. */
export function Tip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      role="tooltip"
      className={cn(
        "pointer-events-none invisible absolute left-0 top-full z-40 mt-2 w-max max-w-[20rem] translate-y-1 rounded-xl border border-white bg-card px-3 py-2.5 text-left text-[13px] font-normal leading-snug text-foreground opacity-0 shadow-[var(--shadow-raised)] transition-[opacity,transform] duration-100 group-hover/tip:visible group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-visible/tip:visible group-focus-visible/tip:translate-y-0 group-focus-visible/tip:opacity-100",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** One remembered source: which test or note, from which dataset. Click to open the real file. */
export function SourceChip({ source }: { source: Source }) {
  const open = useOpenSource();
  const Icon = KIND_ICON[source.kind] ?? FileText;
  const meta = [source.author && !source.label.includes(source.author) ? source.author : null, source.date].filter(Boolean).join(" · ");
  return (
    <button
      type="button"
      onClick={() => open(source)}
      className="group/tip relative inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-left text-xs text-secondary-foreground transition-colors duration-150 hover:border-blue/40 hover:bg-accent/50"
    >
      <Icon className="size-3.5 shrink-0 text-blue" aria-hidden />
      <span className="font-medium">{source.label}</span>
      {meta && <span className="whitespace-nowrap text-muted-foreground">{meta}</span>}
      <span className="whitespace-nowrap font-mono text-[10px] text-muted-foreground">{source.dataset}</span>
      <Tip>
        {source.excerpt ? <>“{source.excerpt}”<br /></> : null}
        <span className="text-xs text-blue">Click to open the file</span>
      </Tip>
    </button>
  );
}

export function SourceList({ sources, label = "From memory" }: { sources: Source[]; label?: string }) {
  if (!sources.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}:</span>
      {sources.map((s, i) => (
        <SourceChip key={`${s.dataset}-${s.label}-${i}`} source={s} />
      ))}
    </div>
  );
}

const LEVEL_TEXT: Record<Level, string> = { strong: "Strong", shaky: "Shaky", gap: "Gap", not_tested: "Not tested" };
const LEVEL_CLASS: Record<Level, string> = {
  strong: "bg-level-strong-bg text-level-strong",
  shaky: "bg-level-shaky-bg text-level-shaky",
  gap: "bg-level-gap-bg text-level-gap",
  not_tested: "bg-level-none-bg text-level-none",
};

export function LevelBadge({ level, score, className }: { level: Level; score?: Score | null; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold", LEVEL_CLASS[level], className)}>
      {LEVEL_TEXT[level]}
      {score && (
        <span className="font-normal opacity-80">
          {score.correct}/{score.total}
        </span>
      )}
    </span>
  );
}

export function MockBadge({ mock }: { mock?: boolean }) {
  if (!mock) return null;
  return (
    <span className="rounded-full border border-dashed border-level-shaky/60 bg-level-shaky-bg px-2 py-0.5 text-[11px] font-semibold text-level-shaky">
      Mock data
    </span>
  );
}

/** Always show something happening while the agent works. */
export function Working({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 text-sm text-muted-foreground">
      <span className="relative flex size-2.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/40" />
        <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
      </span>
      {label}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p className="flex-1">{message}</p>
      {onRetry && (
        <Button size="sm" variant="outline" onClick={onRetry} className="h-8">
          <RotateCw className="size-3.5" aria-hidden /> Retry
        </Button>
      )}
    </div>
  );
}

export function SectionHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-1">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );
}

const AGENT_TEXT: Record<AgentName, { name: string; role: string }> = {
  planner: { name: "Planner", role: "reads the syllabus" },
  coach: { name: "Coach", role: "suggests what to try" },
  checker: { name: "Checker", role: "compares before and after" },
};

/** Which agent produced this (they all share one Cognee memory). */
export function AgentTag({ agent }: { agent: AgentName }) {
  const a = AGENT_TEXT[agent];
  if (!a) return null;
  return (
    <span title={`${a.name} ${a.role}`} className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
      <Bot className="size-3" aria-hidden />
      {a.name}
    </span>
  );
}

/** Answers can contain **bold** from the model; render it instead of showing asterisks. */
export function AnswerText({ text, className }: { text: string; className?: string }) {
  // Split into plain text, **bold** and `code` pieces.
  const parts = text.split(/(\*\*.+?\*\*|`[^`]+`)/g);
  return (
    <p className={className}>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
          <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>
        ) : p.startsWith("`") && p.endsWith("`") && p.length > 2 ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{p.slice(1, -1)}</code>
        ) : (
          p
        ),
      )}
    </p>
  );
}
