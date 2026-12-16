# Demo script (Lane C)

All names and data are sample data. The full 3-minute order is in SPEC.md ("The demo"); this file adds what to say for the Entire moment and a checklist for before and during the demo.

## Before the judges arrive (checklist)
- [ ] Fresh install works on the demo laptop: `uv pip install --python .venv/bin/python -r backend/requirements.txt` finishes without errors (see notes/lane-c.md for the open pin problem).
- [ ] `.env` has the key (never open it on screen).
- [ ] Sample data loaded once: `.venv/bin/python backend/memory_app.py load` (about 2 minutes). Then `./dev.sh`.
- [ ] `curl localhost:8000/health` lists `skill_map`, `student_tests`, `teacher_notes` and `build_history`.
- [ ] Click Reset in the app so memory is back to the pre-demo state (about 15 seconds), then wait for the backend to come back.
- [ ] Ask once ("Which students will need help with fractions, and why?") so the first demo answer is not the first model call.
- [ ] Have the decision checkpoint open in a tab: `entire checkpoint explain 01M9XV782J12WWGFZNFPPWZF7G`. ID written down: **01M9XV782J12WWGFZNFPPWZF7G**.
- [ ] Syllabus (`data/uploads/syllabus_grade4.md`) and exam (`data/uploads/unit3_exam.md`) ready to upload.
- [ ] Never show `.env`, the Entire transcripts' headers, or anything with a real name or email.

## What to show, and what to expect (checked live at pass 10)
1. Class page. Ask: "Which students will need help with fractions, and why?" Expect Maya 3/8, Leo 2/8, Sam 4/8 with sources skill_map, student_tests, teacher_notes.
2. As Ms. Rivera, add a one-line note about Leo (ask a judge for the detail). Expect "Saved" in a few seconds, credited to Ms. Rivera with today's date.
3. Stop the backend, start it again, switch to Mr. Chen. Leo's page still shows the note.
4. Memory off, upload the syllabus: generic advice, no names, "0 memory lookups".
5. Memory on, upload the syllabus: Unit 3 names Maya, Leo and Sam with the earlier skill behind it and what helped, with sources. Unit 4 flags nobody. Approve the suggestions.
6. Upload the Unit 3 exam: Maya 3/8 to 7/8 and Sam 4/8 to 6/8 improved; Leo stays 2/8. Cubby writes a new plan for Leo that cites the new note and does not repeat what failed (no flash cards).
7. Entire moment (below).
8. Close with the real timing (see "Time saved" below).

## The 30-second Entire moment: what we tried / what we learned / what we changed
Checkpoint **01M9XV782J12WWGFZNFPPWZF7G**.

- **What we tried:** "We pushed our first work straight to `main` and it was rejected. We assumed GitHub was blocking it."
- **What we learned:** "It wasn't GitHub. Entire keeps its own copy of the repo and always protects the main branch there. The assistant that gave the first answer was wrong, and the checkpoint shows it correcting itself."
- **What we changed:** "Each of us now works on our own branch and merges into `main` with normal merge commits, never squash. Squashing changes commit IDs and would break the link between each commit and its Entire checkpoint, the thing we're showing you right now."

If the "How was this built?" box is up, ask it: "Why do we merge instead of squash?" It answers from this checkpoint and cites its ID.

## Time saved (fill in with real numbers only)
Someone who has not seen the answer key finds the Unit 3 students by hand from `data/student_tests.md` and `data/teacher_notes.md`, timed. Then the same task in the app, timed.
- By hand: ___ minutes
- In the app: ___ seconds
Do not say a number out loud that we have not measured.

## If something breaks on stage
- Answer says "Memory is empty": the sample data was not loaded; stop, run the load step, restart.
- Reset takes about 15 seconds; talk over it.
- Answers are slow the first time; the checklist warm-up question avoids this.
