import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

// Read-only viewer for the sample source files behind each memory chip.
// Only this fixed list can be read (no user-supplied paths), so nothing else on disk is reachable.
const DATA_DIR = path.resolve(process.cwd(), "..", "data");
const FILES: Record<string, { file: string; title: string }> = {
  student_tests: { file: "student_tests.md", title: "Past math tests" },
  teacher_notes: { file: "teacher_notes.md", title: "Teacher notes" },
  skill_map: { file: "skill_map.md", title: "Skill map" },
  syllabus: { file: "uploads/syllabus_grade4.md", title: "Grade 4 syllabus" },
  exam: { file: "uploads/unit3_exam.md", title: "Unit 3 exam" },
};

export async function GET(request: Request) {
  const dataset = new URL(request.url).searchParams.get("dataset") ?? "";
  try {
    if (dataset === "build_history") {
      const name = (await readdir(DATA_DIR)).find((f) => /^checkpoint_[A-Z0-9]+\.md$/.test(f));
      if (!name) return Response.json({ detail: "No checkpoint file yet." }, { status: 404 });
      return Response.json({ title: "Entire decision checkpoint", file: `data/${name}`, text: await readFile(path.join(DATA_DIR, name), "utf8") });
    }
    const entry = FILES[dataset];
    if (!entry) return Response.json({ detail: "This source lives only in Cubby's memory; there's no file to open." }, { status: 404 });
    return Response.json({ title: entry.title, file: `data/${entry.file}`, text: await readFile(path.join(DATA_DIR, entry.file), "utf8") });
  } catch {
    return Response.json({ detail: "Couldn't open that file." }, { status: 500 });
  }
}
