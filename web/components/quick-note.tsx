"use client";

import { useState } from "react";
import { Check, PenLine } from "lucide-react";

import { ErrorBox, MockBadge, Working } from "@/components/memory-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { teacherName, useAppState } from "@/lib/app-state";
import type { Note, StudentRef } from "@/lib/contract";

export function QuickNote({ students }: { students: StudentRef[] }) {
  const { teacher, memory } = useAppState();
  const [studentId, setStudentId] = useState("leo");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ note: Note; mock: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    setError(null);
    setSaved(null);
    try {
      const res = await api.addNote(teacher, studentId, text.trim());
      setSaved(res);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The note didn't save. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  const options = students.length ? students : [{ id: "leo", name: "Leo" }];
  return (
    <section className="surface space-y-4 p-6" aria-labelledby="note-title">
      <div className="flex items-center gap-2">
        <PenLine className="size-4 text-primary" aria-hidden />
        <h2 id="note-title" className="text-base font-semibold">Quick note</h2>
        <span className="text-sm text-muted-foreground">as {teacherName(teacher)}</span>
      </div>
      <form onSubmit={save} className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="note-student">Student</label>
        <select
          id="note-student"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="h-11 min-w-28 cursor-pointer appearance-none rounded-lg border border-input bg-background bg-[length:16px] bg-[position:right_0.85rem_center] bg-no-repeat pl-4 pr-10 text-sm"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
        >
          {options.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="One line: what helped, what didn't, what they love…"
          aria-label="Note"
          className="h-11 flex-1 bg-background"
          maxLength={300}
        />
        <Button type="submit" className="h-11 px-5" disabled={saving || !text.trim() || !memory}>
          {saving ? "Saving…" : "Save note"}
        </Button>
      </form>
      {!memory && <p className="text-sm text-muted-foreground">Turn memory on to save notes.</p>}
      {saving && <Working label="Saving to Cubby's memory. This can take up to a minute…" />}
      {error && <ErrorBox message={error} onRetry={() => save()} />}
      {saved && (
        <p role="status" className="animate-rise flex flex-wrap items-center gap-2 text-sm text-level-strong">
          <Check className="size-4" aria-hidden />
          Saved: “{saved.note.text}” · {saved.note.author} · {saved.note.date}
          <MockBadge mock={saved.mock} />
        </p>
      )}
    </section>
  );
}
