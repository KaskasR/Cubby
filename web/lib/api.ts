// The only place the web app talks to the backend. Shapes come from ./contract (PLAN.md section 4).
// NEXT_PUBLIC_USE_MOCKS=1 answers from ./mocks without a backend (labeled "Mock data" in the UI).
import type {
  AskResponse,
  BuildAskResponse,
  ClassResponse,
  DecisionResponse,
  ExamResponse,
  Health,
  NoteResponse,
  PlanResponse,
  ResetResponse,
  StudentPage,
  TeacherId,
  TeachersResponse,
} from "./contract";
import { mocks } from "./mocks";

export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "1";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}${path}`, init);
  } catch {
    throw new ApiError("Can't reach Cubby's memory right now. Check the backend is running, then retry.", 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.detail ?? `Something went wrong (${res.status}). Please retry.`, res.status);
  return body as T;
}

const json = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const upload = (file: File, memory: boolean): RequestInit => {
  const form = new FormData();
  form.append("file", file);
  form.append("memory", String(memory));
  return { method: "POST", body: form };
};

export const api = {
  health: (): Promise<Health> => (USE_MOCKS ? mocks.health() : request("/health")),
  teachers: (): Promise<TeachersResponse> => (USE_MOCKS ? mocks.teachers() : request("/teachers")),
  classRoster: (memory: boolean): Promise<ClassResponse> =>
    USE_MOCKS ? mocks.classRoster(memory) : request(`/class?memory=${memory}`),
  ask: (question: string, session_id?: string): Promise<AskResponse> =>
    USE_MOCKS ? mocks.ask(question) : request("/ask", json({ question, session_id })),
  addNote: (teacher_id: TeacherId, student_id: string, text: string): Promise<NoteResponse> =>
    USE_MOCKS ? mocks.addNote(teacher_id, student_id, text) : request("/notes", json({ teacher_id, student_id, text })),
  student: (id: string, memory: boolean): Promise<StudentPage> =>
    USE_MOCKS ? mocks.student(id, memory) : request(`/students/${encodeURIComponent(id)}?memory=${memory}`),
  plan: (file: File, memory: boolean): Promise<PlanResponse> =>
    USE_MOCKS ? mocks.plan(memory) : request("/plan", upload(file, memory)),
  decide: (id: string, teacher_id: TeacherId, decision: "approve" | "reject"): Promise<DecisionResponse> =>
    USE_MOCKS
      ? mocks.decide(id, decision)
      : request(`/suggestions/${encodeURIComponent(id)}/decision`, json({ teacher_id, decision })),
  exam: (file: File, memory: boolean): Promise<ExamResponse> =>
    USE_MOCKS ? mocks.exam(memory) : request("/exams", upload(file, memory)),
  reset: (): Promise<ResetResponse> => (USE_MOCKS ? mocks.reset() : request("/reset", { method: "POST" })),
  buildAsk: (question: string): Promise<BuildAskResponse> =>
    USE_MOCKS ? mocks.buildAsk() : request("/build/ask", json({ question })),
};
