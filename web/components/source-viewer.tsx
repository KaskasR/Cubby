"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FileText, X } from "lucide-react";

import type { Source } from "@/lib/contract";
import { cn } from "@/lib/utils";

type Doc = { title: string; file: string; text: string };
type Open = (source: Source) => void;

const Ctx = createContext<Open>(() => {});
export const useOpenSource = () => useContext(Ctx);

/** Words from the chip that locate the right part of the file: a date, a test name, a teacher. */
function needles(s: Source): string[] {
  const out: string[] = [];
  if (s.date) out.push(s.date);
  const test = s.label.match(/Grade \d \w+ Math Test|Unit \d[^·]*/i)?.[0];
  if (test) out.push(test.trim());
  if (s.excerpt) out.push(s.excerpt.slice(0, 40));
  return out;
}

export function SourceViewerProvider({ children }: { children: React.ReactNode }) {
  const [source, setSource] = useState<Source | null>(null);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = useCallback<Open>((s) => {
    setSource(s);
    setDoc(null);
    setError(null);
    dialogRef.current?.showModal();
    const dataset = s.kind === "exam" ? "exam" : s.kind === "syllabus" ? "syllabus" : s.dataset;
    fetch(`/api/source?dataset=${encodeURIComponent(dataset)}`)
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.detail ?? "Couldn't open that file.");
        setDoc(body);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  // Scroll the matching block into view once the file is shown.
  useEffect(() => {
    if (!doc) return;
    const el = dialogRef.current?.querySelector("[data-hit='true']");
    el?.scrollIntoView({ block: "center" });
  }, [doc]);

  return (
    <Ctx.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        className="m-auto w-[min(56rem,calc(100vw-2rem))] max-h-[85vh] overflow-hidden rounded-3xl border-0 bg-card p-0 text-foreground shadow-[var(--shadow-raised)] backdrop:bg-black/30 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-4 border-b px-6 py-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[17px] font-semibold">
              <FileText className="size-4 text-blue" aria-hidden />
              {doc?.title ?? source?.label ?? "Source"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {doc ? <span className="font-mono">{doc.file}</span> : "Opening…"}
              {source && <> · memory dataset <span className="font-mono">{source.dataset}</span> · cited: {source.label}{source.date ? ` (${source.date})` : ""}</>}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-muted hover:bg-secondary"
            aria-label="Close"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="max-h-[calc(85vh-5rem)] overflow-y-auto px-6 py-5">
          {source?.excerpt && (
            <blockquote className="mb-4 rounded-xl border-l-4 border-blue bg-accent/60 px-4 py-3 text-sm">
              <span className="block text-xs font-medium text-accent-foreground">What Cubby recalled</span>“{source.excerpt}”
            </blockquote>
          )}
          {error && <p className="text-sm text-muted-foreground">{error}</p>}
          {doc && source && <Markdown text={doc.text} hits={needles(source)} />}
        </div>
      </dialog>
    </Ctx.Provider>
  );
}

/** Just enough Markdown for our sample files: headings, tables, bullet lists, paragraphs. */
function Markdown({ text, hits }: { text: string; hits: string[] }) {
  const blocks: { kind: "h" | "table" | "li" | "p"; lines: string[]; level?: number }[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const last = blocks[blocks.length - 1];
    if (/^#+\s/.test(line)) blocks.push({ kind: "h", lines: [line.replace(/^#+\s/, "")], level: line.match(/^#+/)![0].length });
    else if (line.trim().startsWith("|")) {
      if (last?.kind === "table") last.lines.push(line);
      else blocks.push({ kind: "table", lines: [line] });
    }
    else if (/^\s*[-*]\s/.test(line)) blocks.push({ kind: "li", lines: [line.replace(/^\s*[-*]\s/, "")] });
    else blocks.push({ kind: "p", lines: [line] });
  }
  // Which blocks to highlight: a matching block, plus the table under a matching heading.
  const hitAt: boolean[] = [];
  const litAt: boolean[] = [];
  let section = false;
  for (const b of blocks) {
    const hit = hits.some((h) => h && b.lines.join(" ").includes(h));
    if (b.kind === "h") section = hit;
    hitAt.push(hit);
    litAt.push(hit || (b.kind === "table" && section));
  }
  return (
    <div className="space-y-3 text-sm leading-relaxed">
      {blocks.map((b, i) => {
        const hit = hitAt[i];
        const lit = litAt[i];
        const mark = cn("rounded-xl transition-colors", lit && "bg-level-shaky-bg/80 ring-2 ring-level-shaky/40");
        if (b.kind === "h")
          return (
            <p key={i} data-hit={hit} className={cn(mark, b.level === 1 ? "display text-2xl" : "pt-2 text-base font-semibold", lit && "px-2 py-1")}>
              {b.lines[0]}
            </p>
          );
        if (b.kind === "table") {
          const rows = b.lines.filter((l) => !/^\|\s*-/.test(l.trim())).map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
          return (
            <div key={i} data-hit={hit} className={cn("overflow-x-auto", mark, lit && "p-2")}>
              <table className="w-full border-separate border-spacing-0 text-left">
                <thead>
                  <tr>{rows[0].map((c, j) => <th key={j} className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {rows.slice(1).map((r, k) => (
                    <tr key={k}>{r.map((c, j) => <td key={j} className={cn("border-b border-border/60 px-3 py-2", j === 0 && "font-medium")}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (b.kind === "li")
          return (
            <p key={i} data-hit={hit} className={cn("border-l-2 border-border pl-3", mark, lit && "py-1.5 pr-2")}>
              {b.lines[0]}
            </p>
          );
        return (
          <p key={i} data-hit={hit} className={cn("text-muted-foreground", mark)}>
            {b.lines[0]}
          </p>
        );
      })}
    </div>
  );
}
