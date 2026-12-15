# PLAN: Cubby

Written 2:15 PM, Dec 15, by Lane A's planning session. Lanes start about 2:25 PM.
**Feature freeze is 3:45 PM** (moved from 3:15 by the team at 2:15), so we have about 80 minutes of building. Milestones are in order; build top to bottom. Everything below the freeze line is only if we're ahead. See SPEC.md for what "done" means and RULES.md for the five must-haves.

## 1. Foundation (settled; no lane changes these alone)

**Stack: the scaffold, unchanged.** Nothing in the idea needs a different stack.
- `backend/`: Python 3.11 venv at the repo root (`.venv`), FastAPI, Cognee 1.6.13 SDK. Entry point `backend/main.py`, run with uvicorn on port 8000. `backend/cognee_setup.py` loads `.env` and points Cognee's storage at `.cognee_system/` and `.data_storage/` at the repo root (gitignored; this is what survives a restart).
- `web/`: Next.js 16 (App Router) + TypeScript + Tailwind 4 + shadcn/ui, port 3000. Calls the backend at `NEXT_PUBLIC_BACKEND_URL` (default `http://localhost:8000`).
- `./dev.sh` starts both. Commands are in CLAUDE.md.
- LLM: OpenAI through Cognee's `.env` (`LLM_PROVIDER`, `LLM_API_KEY`). Any other model call goes through one small backend module that uses the same key.

**Memory layout (one Cognee dataset per source):**
| Dataset | From | When |
|---|---|---|
| `student_tests` | `data/student_tests.md` | Loaded before the demo |
| `teacher_notes` | `data/teacher_notes.md`, plus notes typed in the app | Loaded before the demo; grows live |
| `skill_map` | `data/skill_map.md` (our ontology) | Loaded before the demo |
| `syllabus` | the uploaded syllabus (`data/uploads/syllabus_grade4.md` in the demo) | Live upload |
| `teaching_results` | approvals and exam outcomes, written by the app | Grows live |
| `build_history` | `data/checkpoint_<id>.md`, written by Lane C | Late milestone |

- Every `data/*.md` file is a source; files in `data/uploads/` are demo uploads and are never pre-loaded. `data/starter/` holds the starter samples and is never loaded.
- `docs/answer-key.md` is the expected result, worked out by hand. Never load it or read it from the app.
- Scores, notes and results live only in Cognee. Plain code does the counting (levels, flags, before/after) on what Cognee returns. Cutoffs: Strong 6–8 of 8, Shaky 4–5, Gap 0–3 (see the answer key).
- With memory off, the backend makes **no** Cognee calls and reports `lookups: 0`.
- Reset restores the pre-demo memory in a few seconds (snapshot of the storage folders, not a re-load).

**Conventions:**
- Every backend response is JSON and includes `"mock": true|false`. The UI shows a small "Mock data" badge whenever `mock` is true.
- Errors: a non-2xx status with `{"detail": "<friendly message>"}`. The UI shows `detail` and offers Retry.
- Git: each lane works on its own branch (`lane-a`, `lane-b`, `lane-c`) and merges into `main` through GitHub, as CLAUDE.md says.

## 2. Milestones (in order)

| # | Target | Milestone | Lane A (web/) | Lane B (backend/, data/) | Done when |
|---|---|---|---|---|---|
| **M1** | 2:55 | **Real sources answered through the UI** | Design tokens (indigo) and the top bar (Cubby name, teacher switch, memory switch with lookup count, Reset). An "Ask Cubby" box on My class that calls `POST /ask` and shows the answer with its source and dataset. | Load `student_tests`, `teacher_notes` and `skill_map` as separate datasets. `POST /ask` answers "Which students will need help with fractions, and why?" from a runtime recall, with sources. Snapshot the loaded memory for Reset. | In the browser, the answer names Maya, Leo and Sam and shows which dataset and file it came from. Proven again after a backend restart. |
| **M2** | 3:05 | **Fresh start works** | Quick note box (teacher switch decides the author). Student page shell: notes list with author and date; the rest from mocks. | `POST /notes` real (saved into `teacher_notes`). `GET /students/{id}` returns real `notes`. `POST /reset` real. | As Ms. Rivera, add a note about Leo, restart the backend, switch to Mr. Chen: Leo's page shows the note with her name and date. |
| **M3** | 3:15 | **Plan from the syllabus, with the memory switch** | My class: syllabus upload, one row per unit (who needs help, the earlier skill, who's strong), sources on each claim; generic advice when memory is off. | `POST /plan` real: memory on flags Unit 3 = Maya, Leo, Sam; Unit 4 = nobody; memory off returns only generic advice and `lookups: 0`. | The before-and-after works in the browser and matches the answer key. |
| **M4** | 3:20 | **Checkpoint as its own dataset** (late, small) | Nothing required. Stretch: the "How was this built?" box. | When Lane C has written `data/checkpoint_<id>.md`, load it as the `build_history` dataset. Stretch: `POST /build/ask` real. | `GET /health` lists `build_history`; a recall about how the app was built cites the checkpoint ID. |
| **M5** | 3:30 | **Student page real** | Skills grid, strengths, what's helped, Try this next with Approve | `GET /students/{id}` fully real; `POST /suggestions/{id}/decision` saves to `teaching_results` | Maya's page matches the answer key; an approval survives a restart |
| **M6** | 3:45 | **Did it help? and Leo's new plan** | Screen 3 | `POST /exams` real, `improve` on results, Leo's new suggestion uses the live note | Matches the answer key; changing the live note changes Leo's plan |
| **— freeze line —** | **3:45** | Only bug fixes on the demo path after this. | | | |
| M7 | | Bonuses (SPEC Tier 2), in SPEC order | Agent labels; motion pass | Planner/Coach/Checker as separate agents on one memory; ontology grounding; MCP only if all else passes | |

**Scope note:** M1–M4 are the must-pass demo (note, restart, memory off vs. on, Unit 3 plan with sources, the Entire checkpoint). M5 and M6 complete demo step 6 (exam check and Leo's new plan) and are tight: if M6 isn't real by 3:45, cut it and demo steps 1–5 and 7. After the freeze: 30 minutes of fixes, rehearsal and submission by 4:15.

**The Entire decision story** stays as SPEC says: during M3, Lane B first commits Unit 3 working **without** the skill map (note the answer), then **with** it, and logs what changed under "Decision moments" in `notes/lane-b.md`.

**Lane C's schedule:** setup and kickoff answers now; first quality pass right after M1 (~2:55); pick the decision checkpoint and write `data/checkpoint_<id>.md` by 3:10 so M4 can load it; passes after M3 and M5; full pass at the 3:45 freeze; then PLAYBOOK prompts 8–10 and submit by 4:15.

## 3. Lanes: who owns which files

One writer per file. If you need a change in a file you don't own, write the request in your notes under that lane's section.

| Lane | Owns | Never edits |
|---|---|---|
| **A: what the user sees** | `web/**`, `PLAN.md` (except the "Proposed contract changes" section, which A and B both append to), `CLAUDE.md`, `SPEC.md`, `IDEA.md`, `PLAYBOOK.md`, `SETUP-*.md`, `IDEA-TEMPLATE.md`, `notes/lane-a.md` | `backend/`, `data/`, Lane C's files |
| **B: brain and memory** | `backend/**`, `data/**` except `data/checkpoint_*.md`, `.env.example`, `.gitignore`, `dev.sh`, `print_title.py`, `notes/lane-b.md` | `web/`, Lane C's files |
| **C: quality & demo** | `tests/**`, `docs/**` (including `docs/answer-key.md`), `README.md`, `RULES.md`, `SPONSORS.md`, `data/checkpoint_*.md`, `notes/lane-c.md` | Any product code: `web/`, `backend/`, and `data/` except its checkpoint files |

Nobody edits `.claude/`, `.entire/` or `.env`. Each person's `.env` is their own and never committed.

## 4. Contract: the HTTP API between web/ and backend/

Base URL: `NEXT_PUBLIC_BACKEND_URL` (default `http://localhost:8000`). JSON unless stated. CORS allows `http://localhost:3000`. Mocks of every endpoint exist on both sides already (see "Mocks" below).

### Shared types
```ts
type TeacherId = "rivera" | "chen";
type Level = "strong" | "shaky" | "gap" | "not_tested";
type AgentName = "planner" | "coach" | "checker";
type Score = { correct: number; total: number };
type StudentRef = { id: string; name: string };          // id is lowercase first name: "maya"
type Skill = { id: string; name: string };               // e.g. { id: "multiplication", name: "Multiplication facts" }
type Memory = { enabled: boolean; lookups: number };     // lookups = Cognee calls made for this response
type Source = {
  dataset: string;                                       // e.g. "student_tests", "teacher_notes"
  kind: "test" | "note" | "skill_map" | "syllabus" | "exam" | "result" | "checkpoint";
  label: string;                                         // what the UI shows: "Grade 3 Spring Math Test" or "Ms. Rivera's note"
  date?: string;                                         // ISO date, e.g. "2026-04-21"
  author?: string;                                       // e.g. "Ms. Rivera"
  excerpt?: string;                                      // short quote of the remembered text
};
type Note = { id: string; student_id: string; text: string; author: string; date: string; source: Source };
type Suggestion = {
  id: string; student_id: string;
  text: string;                                          // what to try
  why: string;                                           // why it fits this student
  sources: Source[];
  status: "proposed" | "approved" | "rejected";
  agent: AgentName;
  replaces: string | null;                               // id of the suggestion this one replaces
  created_at: string;                                    // ISO datetime
};
```

### Endpoints
| Method and path | Request | Response (200 unless noted) |
|---|---|---|
| `GET /health` | | `{ status: "ok", llm_key_configured: boolean, datasets: string[], mock: boolean }` |
| `GET /teachers` | | `{ teachers: { id: TeacherId, name: string, grade: string }[], mock }` |
| `GET /class?memory=true` | | `{ class_name: string, students: StudentRef[], memory: Memory, mock }` |
| `POST /ask` | `{ question: string, session_id?: string }` | `{ answer: string, dataset: string, source: string, memory: { dataset: string, source: string, text: string }[] }` (the scaffold's shape, kept as is; `source` is a file name here) |
| `POST /notes` (201) | `{ teacher_id: TeacherId, student_id: string, text: string }` | `{ note: Note, mock }`. May take up to ~60 s while memory is built; the UI shows "Saving…" until it returns. |
| `GET /students/{id}?memory=true` | | `StudentPage` (below). 404 if unknown. |
| `POST /plan` | multipart: `file` (the syllabus, .md or .txt), `memory` ("true" or "false") | `{ units: Unit[], generic_advice: string[], memory: Memory, agent: "planner", mock }` |
| `POST /suggestions/{id}/decision` | `{ teacher_id: TeacherId, decision: "approve" \| "reject" }` | `{ suggestion: Suggestion, mock }` |
| `POST /exams` | multipart: `file` (the exam, .md or .txt), `memory` ("true" or "false") | `{ exam: { id: string, label: string, date: string }, rows: CheckRow[], memory: Memory, agent: "checker", mock }` |
| `POST /reset` | | `{ status: "ok", mock }` |
| `POST /build/ask` | `{ question: string }` | `{ answer: string, sources: Source[], memory: Memory, mock }` |

```ts
type StudentPage = {
  student: StudentRef;
  tests: { id: string; label: string; date: string }[];  // columns of the skills grid, oldest first
  skills: {                                               // rows of the skills grid
    skill: Skill;
    cells: { test_id: string; level: Level; score: Score | null }[];
    first_gap_test_id: string | null;                     // first test where this skill was Shaky or Gap
  }[];
  strengths: { text: string; sources: Source[] }[];
  helped_before: { text: string; teacher: string; date: string; sources: Source[] }[];
  try_next: Suggestion | null;
  notes: Note[];                                          // newest first
  memory: Memory;
  mock: boolean;
};
type Unit = {
  id: string;                                             // "unit-3"
  name: string;                                           // "Unit 3: Fractions"
  builds_on: Skill[];                                     // from the skill map; [] when memory is off
  needs_help: {
    student: StudentRef;
    reason: string;                                       // one plain sentence
    skills: { skill: Skill; level: Level; score: Score }[];
    sources: Source[];
    suggestion: Suggestion | null;
  }[];
  already_strong: StudentRef[];
  message: string | null;                                 // e.g. "Nobody needs extra help for this unit."
};
type CheckRow = {
  student: StudentRef;
  skill: Skill;                                           // the skill that was planned for
  before: Score; after: Score;
  before_level: Level; after_level: Level;
  tried: Suggestion | null;
  result: "improved" | "no_change" | "not_enough_data";   // "improved" = up at least one level
  new_suggestion: Suggestion | null;                      // set when result is "no_change"
};
```

**Memory switch:** `memory=false` (query or form field) means the backend makes no Cognee calls. Responses then have `memory: { enabled: false, lookups: 0 }`, `units[*].needs_help` and `already_strong` empty, and `generic_advice` non-empty.

### Mocks
- **Backend:** `backend/mock_api.py` serves every endpoint above that isn't real yet, with contract-shaped sample responses and `"mock": true`. Lane B replaces them one by one with real code in other modules and deletes each mock as it goes.
- **Web:** `web/lib/contract.ts` (the types above), `web/lib/api.ts` (the only place the web calls the backend), and `web/lib/mocks.ts`. Setting `NEXT_PUBLIC_USE_MOCKS=1` makes `api.ts` answer from `mocks.ts` without a backend.
- No mock may remain on the demo path at the freeze. Lane C greps for `mock` responses on every pass.

## 5. Proposed contract changes
(empty)
