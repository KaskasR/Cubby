"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Not a secret: where the backend runs. Override with NEXT_PUBLIC_BACKEND_URL.
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

type MemorySource = { dataset: string; source: string; text: string };
type AskResponse = { answer: string; dataset: string; source: string; memory: MemorySource[] };

export default function Home() {
  const [question, setQuestion] = useState("What caused the incident and which ticket is related?");
  const [result, setResult] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${BACKEND_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.detail ?? `Backend returned ${res.status}`);
      setResult(body as AskResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-16">
      <header className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">Placeholder page</p>
        <h1 className="text-3xl font-semibold tracking-tight">Cubby</h1>
        <p className="text-muted-foreground">An agent that remembers. Ask a question and see the memory behind the answer.</p>
      </header>

      <form onSubmit={ask} className="flex gap-2">
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about the sample data"
          aria-label="Question"
        />
        <Button type="submit" disabled={loading || !question.trim()}>
          {loading ? "Recalling…" : "Ask"}
        </Button>
      </form>

      {error && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Answer</CardTitle>
            <CardDescription>
              From <span className="font-medium text-foreground">{result.source}</span> (dataset{" "}
              <code>{result.dataset}</code>)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>{result.answer}</p>
            <div className="space-y-2">
              <h2 className="text-sm font-medium">Memory behind this answer</h2>
              <ul className="space-y-2">
                {result.memory.map((m, i) => (
                  <li key={`${m.dataset}-${i}`} className="rounded-md border p-3 text-sm">
                    <p className="mb-1 text-xs text-muted-foreground">
                      {m.source} · dataset <code>{m.dataset}</code>
                    </p>
                    <p>{m.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
