import { Suspense } from "react";

import { StudentView } from "@/components/student-view";

export default function StudentPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <StudentView />
    </Suspense>
  );
}
