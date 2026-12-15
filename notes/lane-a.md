# Lane A notes

Only Lane A writes this file.

## Decisions

- Moved `shadcn` to devDependencies (it's only needed at build time for its stylesheet). That cleared the 2 high and 1 medium findings it pulled in (diff, open, picomatch).

- Shared UI state (teacher, memory switch, last plan/exam, reset counter) lives in one React context, `web/lib/app-state.tsx`. Teacher and memory switch are kept in localStorage (UI preferences only, no student data).
- Memory off = the web makes no Cognee call for Ask and the build box (shows 0 lookups); for /plan, /students and /exams it passes `memory=false` so the backend returns generic/empty answers.
- Reset waits for `/health` after POST /reset (Lane B's reset restarts the backend, ~15 s) before reloading screens, so nothing errors mid-restart.
- Every screen shows a "Mock data" badge whenever a response has `mock: true`, so mocks can't hide on the demo path.
- Student page split into a server `page.tsx` with `<Suspense>` + client `components/student-view.tsx`: Next 16 refuses `useParams()` outside Suspense.

## Decision moments

- **Memory switch = no Cognee at all, not a hidden flag** (999abdd, components/ask-cubby.tsx and build-ask.tsx). Tried: sending `memory=false` to every endpoint and letting the backend decide. Learned: for Ask that still hit Cognee, so "0 lookups" would be a lie and the load-bearing demo wouldn't prove anything. Changed: with memory off the web makes no Cognee call for Ask and the build box and shows 0 lookups; plan/students/exams pass memory=false and the backend returns generic advice. The off-vs-on contrast is now honest.
- **Reset waits for memory to come back** (M2 commit). Tried: reloading screens right after POST /reset. Learned: Lane B's reset restarts the backend to restore the Cognee snapshot (~15 s), so screens errored. Changed: Reset polls /health and shows "Restoring memory…" before reloading.

## For lane B

- **M5 needed for the demo, 2:37.** Approve on a real plan suggestion returns 404 "That suggestion isn't available any more": `POST /suggestions/sug-leo-unit-3/decision` is still served by `mock_api.py:171`, which only knows the mock ids. The real ids live in `plan_service.SUGGESTIONS`. Repro: upload the syllabus (memory on), click Approve under Leo in Unit 3. Expected: 200 with `status: "approved"`, saved to Cognee so Leo's student page shows it and /exams can find it.

- RESOLVED 2:38 (833ff26): re-checked in the browser after a fresh restart — the answer names Maya 3/8, Leo 2/8, Sam 4/8 with skill_map, student_tests, teacher_notes. Was: STILL OPEN, re-checked 2:30 on main b8df172 after a backend restart, 3 of 3 runs:** the combined answer says "I can't name specific students… the test scores don't identify students who are weak in those skills". Your note says it worked for you; on a fresh load of the current data/ it doesn't. Why: the question text ("fractions") is sent to every dataset, and student_tests has no fractions, so its recall comes back empty-handed before the combine step. Fix: step 1 recall skill_map for what the topic builds on (→ "Multiplication facts, Division facts"); step 2 recall student_tests and teacher_notes with a rewritten query like "Which students scored shaky or gap in Multiplication facts or Division facts on the latest test, with scores?"; step 3 combine. Both recalls stay at runtime, so nothing is hard-coded.
- Original report, 2:24 PM. Demo step: Ask Cubby "Which students will need help with fractions, and why?". Expected: names Maya, Leo, Sam with their multiplication/division scores. Got: "The context doesn't name any students…". Repro: load the 3 datasets (`memory_app.py load`), then `curl -X POST localhost:8000/ask -d '{"question":"Which students will need help with fractions, and why?"}'`. Cause: `/ask` recalls each dataset separately, so skill_map alone knows fractions→multiplication but no students, and student_tests alone has no fractions. Suggested fix: two steps — recall skill_map for the prerequisites of the topic, then recall student_tests + teacher_notes with "who is shaky or has a gap in <those skills>", then answer from both. Screenshot: docs/qa/ isn't mine; see Lane A M1 evidence below.
- RESOLVED 2:30 (e556fed combines all recalls with one LLM call). Was: `backend/main.py:91` returns `memory[0]` (always skill_map, alphabetical) as the answer. For "What has helped Leo with multiplication?" the top answer is "The context doesn't mention Leo", while teacher_notes said "Working with a partner has helped Leo; flash cards frustrated him". Fix: one final LLM step that writes the answer from all recalled results (or recall with `datasets=[all]` in one call), and set `dataset`/`source` to the one that contributed most. The UI already shows every source under "What each source said".

- 2:20 PM: the team moved the freeze to **3:45**. PLAN.md now has M5 (3:30, student page real + approvals) and M6 (3:45, POST /exams real + Leo's new plan) above the freeze line. If your /goal prompt says 3:15, go by PLAN.md.

## For lane C

- 2:20 PM: the team moved the freeze to **3:45**. Please update RULES.md ("Our feature freeze") to 3:45. Checkpoint file `data/checkpoint_<id>.md` by 3:10 please; your schedule is in PLAN.md section 2.

## Milestones

From PLAN.md section 2. Tick each with its evidence.

- [x] M1 (2:55): indigo design tokens, top bar (teacher switch, memory switch with lookups, Reset), Ask Cubby box showing answer + source from POST /ask. **Done 2:27.** Evidence: after a full backend restart, Ask showed real Cognee recall from skill_map, student_tests and teacher_notes, each with its dataset and file ("Leo does better working with a partner… Flash cards frustrated him"; "4/8 in fall to 2/8 in spring"). Memory off: 0 lookups, no Cognee call. Snyk web code + open source: 0 issues. Build and lint pass. Open on Lane B: the top answer is memory[0], and the fractions question names no students (reported under For lane B).
- [x] M2 (3:05): quick note box; student page shell with real notes (author, date). **Done 2:32.** Evidence (screenshots in chat): as Ms. Rivera saved "Leo loves basketball. Counting baskets in groups of 3 clicked today." (real, no mock badge) → stopped and restarted ./dev.sh → switched to Mr. Chen → Leo's page lists the note "Ms. Rivera · 2026-12-15" under Notes and What's helped before, plus the real skills grid. Reset → button shows "Restoring memory…", waits for /health, page reloads, the note is gone. Phone width: no sideways scroll (375 = 375). Snyk web: 0 issues. Build + lint pass.
- [x] M3 (3:15): My class: syllabus upload, unit rows with sources, generic advice when memory is off. **Done 2:37.** Evidence (screenshots in chat), after a fresh ./dev.sh restart, as Mr. Chen: uploaded syllabus_grade4.md → "Planner is checking every unit…" → real plan (no mock badge, Planner label, 4 lookups): Unit 1 Noah, Unit 2 Noah, Unit 3 Maya 3/8, Leo 2/8, Sam 4/8 (Gap/Gap/Shaky) each with test + skill map + teacher note sources and a Coach suggestion (Leo's = partner quiz, no flash cards), Unit 4 "Nobody needs extra help", Unit 5 Maya… — matches docs/answer-key.md. Memory off → Plan again → 0 lookups, 3 generic tips, no names. Snyk web 0 issues.
- [ ] M4 (stretch): How was this built? box
- [x] M5 (3:30): student page real: skills grid, strengths, what's helped, Try this next with Approve. **Done 2:41.** Evidence (screenshots in chat): as Mr. Chen planned from the syllabus, clicked Approve under Leo in Unit 3 → "Saving to Cubby's memory…" (~30 s, Cognee write) → "Approved. Cubby will check it against the next exam." Stopped and restarted ./dev.sh → Leo's page: skills grid (Multiplication Shaky 4/8 → Gap 2/8, "First slipped here"), strengths with test sources, what's helped before, and Try this next = the partner suggestion, Coach label, 3 sources, Approved. Also added the Why? path (unit → earlier skill → test score → teacher note) on each flagged student. Snyk web 0 issues.
- [ ] M6 (3:45): Did it help? screen with Leo's new plan
