"use client";

import { Check } from "lucide-react";

import { AgentTag, SourceList } from "@/components/memory-ui";
import { Button } from "@/components/ui/button";
import type { Suggestion } from "@/lib/contract";
import { cn } from "@/lib/utils";

export function SuggestionCard({
  s,
  deciding,
  onDecide,
}: {
  s: Suggestion;
  deciding: boolean;
  onDecide: (s: Suggestion, d: "approve" | "reject") => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-[15px] font-medium">{s.text}</p>
        <AgentTag agent={s.agent} />
      </div>
      <p className="text-sm text-muted-foreground">{s.why}</p>
      <SourceList sources={s.sources} label="Because of" />
      {s.status === "proposed" ? (
        <div className="flex gap-2 pt-1">
          <Button className="lift h-11 px-5" onClick={() => onDecide(s, "approve")} disabled={deciding}>
            <Check className="size-4" aria-hidden /> Approve
          </Button>
          <Button variant="ghost" className="h-11" onClick={() => onDecide(s, "reject")} disabled={deciding}>
            Not now
          </Button>
        </div>
      ) : (
        <p className={cn("text-sm font-medium", s.status === "approved" ? "text-level-strong" : "text-muted-foreground")}>
          {s.status === "approved" ? "Approved. Cubby will check it against the next exam." : "Set aside."}
        </p>
      )}
    </div>
  );
}
