"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Lightbulb, MessageSquareText, Sparkles, Star } from "lucide-react";

import { ErrorBox, LevelBadge, MockBadge, SourceList, Working } from "@/components/memory-ui";
import { SuggestionCard } from "@/components/suggestion-card";
import { api } from "@/lib/api";
import { useAppState } from "@/lib/app-state";
import type { StudentPage, Suggestion } from "@/lib/contract";
import { cn } from "@/lib/utils";

export function StudentView() {
  const { id } = useParams<{ id: string }>();
  const { memory, teacher, setLookups, resetCount } = useAppState();
  const [data, setData] = useState<StudentPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [deciding, setDeciding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.student(id, memory);
      setData(res);
      setLookups(res.memory.lookups);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load this student. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [id, memory, setLookups]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount and when memory/reset change
    load();
  }, [load, resetCount]);

  async function decide(s: Suggestion, decision: "approve" | "reject") {
    setDeciding(true);
    try {
      const res = await api.decide(s.id, teacher, decision);
      setData((d) => (d ? { ...d, try_next: res.suggestion } : d));
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't save. Please retry.");
    } finally {
      setDeciding(false);
    }
  }

  const name = data?.student.name ?? id.charAt(0).toUpperCase() + id.slice(1);
  return (
    <div className="space-y-8">
      <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> My class
      </Link>
      <header className="animate-rise flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="eyebrow">Student</p>
          <h1 className="text-[34px] font-semibold leading-tight">{name}</h1>
        </div>
        <MockBadge mock={data?.mock} />
      </header>

      {loading && <Working label={`Recalling everything about ${name}…`} />}
      {error && <ErrorBox message={error} onRetry={load} />}

      {data && !memory && (
        <p className="surface p-6 text-muted-foreground">Memory is off, so Cubby knows nothing about {name}.</p>
      )}

      {data && memory && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-6">
            {/* Skills over time */}
            <section className="surface overflow-hidden" aria-labelledby="skills-title">
              <div className="p-6 pb-3">
                <h2 id="skills-title" className="text-base font-semibold">Skills over time</h2>
              </div>
              {data.skills.length === 0 ? (
                <p className="px-6 pb-6 text-sm text-muted-foreground">Nothing remembered about {name}&apos;s tests yet.</p>
              ) : (
                <div className="overflow-x-auto px-6 pb-6">
                  <table className="w-full min-w-[32rem] border-separate border-spacing-0 text-sm">
                    <thead>
                      <tr>
                        <th scope="col" className="py-2 pr-4 text-left font-medium text-muted-foreground">Skill</th>
                        {data.tests.map((t) => (
                          <th key={t.id} scope="col" className="px-2 py-2 text-left font-medium text-muted-foreground">
                            {t.label}
                            <span className="block text-xs font-normal">{t.date}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.skills.map((row) => (
                        <tr key={row.skill.id}>
                          <th scope="row" className="border-t py-2.5 pr-4 text-left font-medium">{row.skill.name}</th>
                          {data.tests.map((t) => {
                            const cell = row.cells.find((c) => c.test_id === t.id);
                            return (
                              <td key={t.id} className={cn("border-t px-2 py-2.5", row.first_gap_test_id === t.id && "relative")}>
                                <LevelBadge level={cell?.level ?? "not_tested"} score={cell?.score} />
                                {row.first_gap_test_id === t.id && (
                                  <span className="mt-1 block text-[11px] text-muted-foreground">First slipped here</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Try this next */}
            <section className="surface space-y-3 p-6" aria-labelledby="next-title">
              <div className="flex items-center gap-2">
                <Lightbulb className="size-4 text-primary" aria-hidden />
                <h2 id="next-title" className="text-base font-semibold">Try this next</h2>
              </div>
              {!data.try_next ? (
                <p className="text-sm text-muted-foreground">No suggestion yet. Upload a syllabus on My class to plan.</p>
              ) : (
                <SuggestionCard s={data.try_next} deciding={deciding} onDecide={decide} />
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-6">
            <section className="surface space-y-3 p-6" aria-labelledby="strengths-title">
              <div className="flex items-center gap-2">
                <Star className="size-4 text-primary" aria-hidden />
                <h2 id="strengths-title" className="text-base font-semibold">Strengths</h2>
              </div>
              {data.strengths.length === 0 && <p className="text-sm text-muted-foreground">None remembered yet.</p>}
              {data.strengths.map((s, i) => (
                <div key={i} className="space-y-2">
                  <p className="text-sm">{s.text}</p>
                  <SourceList sources={s.sources} />
                </div>
              ))}
            </section>

            <section className="surface space-y-3 p-6" aria-labelledby="helped-title">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" aria-hidden />
                <h2 id="helped-title" className="text-base font-semibold">What&apos;s helped before</h2>
              </div>
              {data.helped_before.length === 0 && <p className="text-sm text-muted-foreground">Nothing remembered yet.</p>}
              {data.helped_before.map((h, i) => (
                <div key={i} className="space-y-1">
                  <p className="text-sm">{h.text}</p>
                  <p className="text-xs text-muted-foreground">{h.teacher} · {h.date}</p>
                </div>
              ))}
            </section>

            <section className="surface space-y-3 p-6" aria-labelledby="notes-title">
              <div className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-primary" aria-hidden />
                <h2 id="notes-title" className="text-base font-semibold">Notes</h2>
              </div>
              {data.notes.length === 0 && <p className="text-sm text-muted-foreground">No notes remembered yet.</p>}
              <ul className="space-y-3">
                {data.notes.map((n) => (
                  <li key={n.id} className="animate-rise border-l-2 border-primary/30 pl-3">
                    <p className="text-sm">{n.text}</p>
                    <p className="text-xs text-muted-foreground">{n.author} · {n.date}</p>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
