"use client";

import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";

import type { StudentRef } from "@/lib/contract";

export function ClassList({ students }: { students: StudentRef[] }) {
  return (
    <section className="surface space-y-4 p-6" aria-labelledby="class-title">
      <div className="flex items-center gap-2">
        <Users className="size-4 text-primary" aria-hidden />
        <h2 id="class-title" className="text-base font-semibold">Students</h2>
      </div>
      {students.length === 0 ? (
        <p className="text-sm text-muted-foreground">Memory is off, so Cubby can&apos;t list your students.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((s) => (
            <li key={s.id}>
              <Link
                href={`/students/${s.id}`}
                className="lift group flex min-h-12 items-center justify-between rounded-lg border bg-background px-4 py-3 text-sm font-medium"
              >
                {s.name}
                <ChevronRight className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
