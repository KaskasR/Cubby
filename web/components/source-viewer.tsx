"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FileText, X } from "lucide-react";

import type { Source, StudentRef } from "@/lib/contract";
import { cn } from "@/lib/utils";

type Doc = { title: string; file: string; text: string };
type Open = (source: Source, student?: StudentRef) => void;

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
  const [student, setStudent] = useState<StudentRef | null>(null);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = useCallback<Open>((s, who) => {
    setSource(s);
    // On a student's page, a test chip opens that student's own paper.
    const fromPath = window.location.pathname.match(/^\/students\/([^/]+)/)?.[1];
    setStudent(who ?? (fromPath ? { id: fromPath, name: fromPath[0].toUpperCase() + fromPath.slice(1) } : null));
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
    const el = dialogRef.current?.querySelector("[data-paper]") ?? dialogRef.current?.querySelector("[data-hit='true']");
    el?.scrollIntoView({ block: el.hasAttribute("data-paper") ? "start" : "center" });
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
          {doc && source && student && source.kind === "test" && <TestPaper text={doc.text} source={source} student={student} />}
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

/** One student's own test, read from the remembered test file: each skill as a row of question marks. */
function TestPaper({ text, source, student }: { text: string; source: Source; student: StudentRef }) {
  const sections = text.split(/\n(?=## )/);
  const section = sections.find((s) => s.includes(source.label) || (source.date && s.includes(source.date)));
  if (!section) return null;
  const heading = section.split("\n")[0].replace(/^##\s*/, "");
  const lines = section.split("\n").filter((l) => l.trim().startsWith("|") && !/^\|\s*-/.test(l.trim()));
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const head = lines[0] ? cells(lines[0]) : [];
  const row = lines.slice(1).map(cells).find((r) => r[0]?.toLowerCase() === student.name.toLowerCase() || r[0]?.toLowerCase() === student.id);
  if (!row) return null;
  const items = head.slice(1).map((skill, i) => {
    const [c, n] = (row[i + 1] ?? "").split("/").map(Number);
    return { skill, correct: c, total: n };
  }).filter((x) => Number.isFinite(x.correct) && Number.isFinite(x.total));
  const right = items.reduce((a, x) => a + x.correct, 0);
  const all = items.reduce((a, x) => a + x.total, 0);
  return (
    <div data-paper className="mb-6 scroll-mt-4 rounded-2xl border bg-background/60 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-dashed pb-3">
        <div>
          <p className="eyebrow">Test paper</p>
          <p className="text-lg font-semibold">{row[0]}&apos;s {heading.replace(/^Test \d+:\s*/, "")}</p>
        </div>
        <p className="display text-3xl tabular-nums">{right}<span className="text-base text-muted-foreground">/{all}</span></p>
      </div>
      <ul className="mt-4 space-y-3">
        {items.map((x) => {
          const level = (x.correct / x.total) * 8 >= 6 ? "strong" : (x.correct / x.total) * 8 >= 5 ? "shaky" : "gap";
          return (
            <li key={x.skill} className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="w-48 text-sm font-medium">{x.skill}</span>
              <span className="flex gap-1" aria-label={`${x.correct} of ${x.total} questions right`}>
                {Array.from({ length: x.total }, (_, i) => (
                  <span
                    key={i}
                    className={cn("grid size-6 place-items-center rounded-md text-[11px] font-bold", i < x.correct ? "bg-level-strong-bg text-level-strong" : "bg-level-gap-bg text-level-gap")}
                    aria-hidden
                  >
                    {i < x.correct ? "✓" : "✗"}
                  </span>
                ))}
              </span>
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums", level === "strong" ? "bg-level-strong-bg text-level-strong" : level === "shaky" ? "bg-level-shaky-bg text-level-shaky" : "bg-level-gap-bg text-level-gap")}>
                {x.correct}/{x.total} · {level === "strong" ? "Strong" : level === "shaky" ? "Shaky" : "Gap"}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-muted-foreground">
        Memory holds how many questions {row[0]} got right in each skill, not the questions themselves, so ticks are grouped, not in question order. The full class sheet is below.
      </p>
    </div>
  );
}
