// MOCK responses shaped exactly like the contract (web/lib/contract.ts), used only when
// NEXT_PUBLIC_USE_MOCKS=1. Every one has mock: true, so the UI shows a "Mock data" badge.
// No mock may remain on the demo path at the 3:15 freeze.
import type {
  AskResponse,
  BuildAskResponse,
  ClassResponse,
  DecisionResponse,
  ExamResponse,
  Health,
  Memory,
  NoteResponse,
  PlanResponse,
  ResetResponse,
  Source,
  StudentPage,
  StudentRef,
  Suggestion,
  TeacherId,
  TeachersResponse,
} from "./contract";

const students: StudentRef[] = ["Maya", "Leo", "Sam", "Priya", "Ava", "Noah"].map((name) => ({
  id: name.toLowerCase(),
  name,
}));
const byId = (id: string) => students.find((s) => s.id === id) ?? { id, name: id };
const mem = (enabled: boolean, lookups: number): Memory => ({ enabled, lookups: enabled ? lookups : 0 });
const spring: Source = { dataset: "student_tests", kind: "test", label: "Grade 3 Spring Math Test", date: "2026-04-21" };
const note = (author: string, date: string, excerpt: string): Source => ({
  dataset: "teacher_notes",
  kind: "note",
  label: `${author}'s note`,
  date,
  author,
  excerpt,
});
const mult = { id: "multiplication", name: "Multiplication facts" };
const suggestion = (id: string, student_id: string, text: string, why: string, sources: Source[]): Suggestion => ({
  id,
  student_id,
  text,
  why,
  sources,
  status: "proposed",
  agent: "coach",
  replaces: null,
  created_at: new Date().toISOString(),
});
const mayaSug = suggestion(
  "sug-maya-1",
  "maya",
  "Grid-paper arrays for times tables, 10 minutes three times a week.",
  "Arrays clicked for Maya in Grade 3, and she's strong in shapes.",
  [note("Ms. Rivera", "2026-02-10", "Grid-paper arrays are still working for Maya."), spring],
);
const leoSug = suggestion(
  "sug-leo-1",
  "leo",
  "Short partner practice on times tables instead of long worksheets.",
  "Leo does better with a partner; flash cards didn't work for him.",
  [note("Ms. Rivera", "2026-03-05", "Leo does better working with a partner than alone."), spring],
);

const delay = <T,>(value: T, ms = 400) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

export const mocks = {
  health: (): Promise<Health> =>
    delay({ status: "ok", llm_key_configured: true, datasets: ["student_tests", "teacher_notes", "skill_map"], mock: true }),

  teachers: (): Promise<TeachersResponse> =>
    delay({
      teachers: [
        { id: "rivera", name: "Ms. Rivera", grade: "Grade 3" },
        { id: "chen", name: "Mr. Chen", grade: "Grade 4" },
      ],
      mock: true,
    }),

  classRoster: (memory: boolean): Promise<ClassResponse> =>
    delay({ class_name: "Room 4", students: memory ? students : [], memory: mem(memory, 1), mock: true }),

  ask: (question: string): Promise<AskResponse> =>
    delay({
      answer: `Mock answer to "${question}": Maya, Leo and Sam will likely need help with fractions, because their multiplication is a gap or shaky.`,
      dataset: "student_tests",
      source: "student_tests.md",
      memory: [{ dataset: "student_tests", source: "student_tests.md", text: "Mock: Maya 3/8, Leo 2/8, Sam 4/8 in multiplication." }],
    }),

  addNote: (teacher_id: TeacherId, student_id: string, text: string): Promise<NoteResponse> => {
    const author = teacher_id === "rivera" ? "Ms. Rivera" : "Mr. Chen";
    const date = new Date().toISOString().slice(0, 10);
    return delay({ note: { id: `note-mock-${Date.now()}`, student_id, text, author, date, source: note(author, date, text) }, mock: true }, 800);
  },

  student: (id: string, memory: boolean): Promise<StudentPage> =>
    delay({
      student: byId(id),
      tests: memory
        ? [
            { id: "g3-fall", label: "Grade 3 Fall", date: "2025-11-14" },
            { id: "g3-spring", label: "Grade 3 Spring", date: "2026-04-21" },
          ]
        : [],
      skills: memory
        ? [
            {
              skill: mult,
              first_gap_test_id: "g3-fall",
              cells: [
                { test_id: "g3-fall", level: "shaky", score: { correct: 4, total: 8 } },
                { test_id: "g3-spring", level: "gap", score: { correct: 3, total: 8 } },
              ],
            },
          ]
        : [],
      strengths: memory ? [{ text: "Shapes: strong on every test", sources: [spring] }] : [],
      helped_before: memory
        ? [{ text: "Drawing arrays on grid paper", teacher: "Ms. Rivera", date: "2025-10-02", sources: [note("Ms. Rivera", "2025-10-02", "Arrays clicked.")] }]
        : [],
      try_next: memory ? (id === "leo" ? leoSug : mayaSug) : null,
      notes: [],
      memory: mem(memory, 3),
      mock: true,
    }),

  plan: (memory: boolean): Promise<PlanResponse> =>
    delay(
      {
        units: [
          {
            id: "unit-3",
            name: "Unit 3: Fractions",
            builds_on: memory ? [mult, { id: "division", name: "Division facts" }] : [],
            needs_help: memory
              ? [
                  { student: byId("maya"), reason: "Multiplication was a gap on the Grade 3 Spring test.", skills: [{ skill: mult, level: "gap", score: { correct: 3, total: 8 } }], sources: [spring], suggestion: mayaSug },
                  { student: byId("leo"), reason: "Multiplication was a gap on the Grade 3 Spring test.", skills: [{ skill: mult, level: "gap", score: { correct: 2, total: 8 } }], sources: [spring], suggestion: leoSug },
                ]
              : [],
            already_strong: memory ? [byId("priya"), byId("ava"), byId("noah")] : [],
            message: null,
          },
          { id: "unit-4", name: "Unit 4: Angles & Shapes", builds_on: [], needs_help: [], already_strong: [], message: memory ? "Nobody needs extra help for this unit." : null },
        ],
        generic_advice: memory ? [] : ["Fractions can be hard. Consider reviewing multiplication before Unit 3."],
        memory: mem(memory, 4),
        agent: "planner",
        mock: true,
      },
      900,
    ),

  decide: (id: string, decision: "approve" | "reject"): Promise<DecisionResponse> =>
    delay({ suggestion: { ...(id.startsWith("sug-leo") ? leoSug : mayaSug), id, status: decision === "approve" ? "approved" : "rejected" }, mock: true }),

  exam: (memory: boolean): Promise<ExamResponse> =>
    delay(
      {
        exam: { id: "unit3-exam", label: "Grade 4 Unit 3 Exam", date: "2026-11-06" },
        rows: memory
          ? [
              { student: byId("maya"), skill: mult, before: { correct: 3, total: 8 }, after: { correct: 7, total: 8 }, before_level: "gap", after_level: "strong", tried: { ...mayaSug, status: "approved" }, result: "improved", new_suggestion: null },
              {
                student: byId("leo"), skill: mult, before: { correct: 2, total: 8 }, after: { correct: 2, total: 8 }, before_level: "gap", after_level: "gap", tried: { ...leoSug, status: "approved" }, result: "no_change",
                new_suggestion: { ...leoSug, id: "sug-leo-2", replaces: "sug-leo-1", text: "Times tables as basketball scoring problems, with a partner.", why: "Mock: uses the newest note about Leo." },
              },
            ]
          : [],
        memory: mem(memory, 5),
        agent: "checker",
        mock: true,
      },
      900,
    ),

  reset: (): Promise<ResetResponse> => delay({ status: "ok", mock: true }),

  buildAsk: (): Promise<BuildAskResponse> =>
    delay({
      answer: "Mock answer: we tested whether the skill map made the Unit 3 plan better.",
      sources: [{ dataset: "build_history", kind: "checkpoint", label: "Entire checkpoint (mock)" }],
      memory: mem(true, 1),
      mock: true,
    }),
};
