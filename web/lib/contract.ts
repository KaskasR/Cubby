// The HTTP contract between web/ and backend/. Mirrors PLAN.md section 4 exactly.
// Lanes may ADD optional fields or endpoints; never rename, remove or change meaning (see CLAUDE.md).

export type TeacherId = "rivera" | "chen";
export type Level = "strong" | "shaky" | "gap" | "not_tested";
export type AgentName = "planner" | "coach" | "checker";
export type Score = { correct: number; total: number };
export type StudentRef = { id: string; name: string };
export type Skill = { id: string; name: string };
export type Memory = { enabled: boolean; lookups: number };

export type Source = {
  dataset: string;
  kind: "test" | "note" | "skill_map" | "syllabus" | "exam" | "result" | "checkpoint";
  label: string;
  date?: string;
  author?: string;
  excerpt?: string;
};

export type Note = { id: string; student_id: string; text: string; author: string; date: string; source: Source };

export type Suggestion = {
  id: string;
  student_id: string;
  text: string;
  why: string;
  sources: Source[];
  status: "proposed" | "approved" | "rejected";
  agent: AgentName;
  replaces: string | null;
  created_at: string;
};

export type Mocked = { mock: boolean };

export type Health = { status: "ok"; llm_key_configured: boolean; datasets: string[] } & Mocked;
export type Teacher = { id: TeacherId; name: string; grade: string };
export type TeachersResponse = { teachers: Teacher[] } & Mocked;
export type ClassResponse = { class_name: string; students: StudentRef[]; memory: Memory } & Mocked;

// POST /ask keeps the scaffold's shape (no `mock` field; it is real).
export type AskResponse = {
  answer: string;
  dataset: string;
  source: string;
  memory: { dataset: string; source: string; text: string }[];
};

export type NoteResponse = { note: Note } & Mocked;

export type StudentPage = {
  student: StudentRef;
  tests: { id: string; label: string; date: string }[];
  skills: {
    skill: Skill;
    cells: { test_id: string; level: Level; score: Score | null }[];
    first_gap_test_id: string | null;
  }[];
  strengths: { text: string; sources: Source[] }[];
  helped_before: { text: string; teacher: string; date: string; sources: Source[] }[];
  try_next: Suggestion | null;
  notes: Note[];
  memory: Memory;
} & Mocked;

export type Unit = {
  id: string;
  name: string;
  builds_on: Skill[];
  needs_help: {
    student: StudentRef;
    reason: string;
    skills: { skill: Skill; level: Level; score: Score }[];
    sources: Source[];
    suggestion: Suggestion | null;
  }[];
  already_strong: StudentRef[];
  message: string | null;
};

export type PlanResponse = { units: Unit[]; generic_advice: string[]; memory: Memory; agent: "planner" } & Mocked;
export type DecisionResponse = { suggestion: Suggestion } & Mocked;

export type CheckRow = {
  student: StudentRef;
  skill: Skill;
  before: Score;
  after: Score;
  before_level: Level;
  after_level: Level;
  tried: Suggestion | null;
  result: "improved" | "no_change" | "not_enough_data";
  new_suggestion: Suggestion | null;
};

export type ExamResponse = {
  exam: { id: string; label: string; date: string };
  rows: CheckRow[];
  memory: Memory;
  agent: "checker";
} & Mocked;

export type ResetResponse = { status: "ok" } & Mocked;
export type BuildAskResponse = { answer: string; sources: Source[]; memory: Memory } & Mocked;
