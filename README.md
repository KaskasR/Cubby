# Cubby

Every year, students get a new teacher who has to start from zero. Cubby makes sure they don't.

Cubby is a school memory for elementary teachers, built on Cognee. It remembers every past test and teacher note, so a new teacher knows which students will need help before a unit starts, why, and what has helped them before. All data in this repo is sample data: no real students, teachers or schools.

## The demo in one minute
1. **Ask:** "Which students will need help with fractions, and why?" Cubby names Maya, Leo and Sam, explains that fractions build on multiplication and division facts, and shows the test scores and teacher notes behind the answer.
2. **Remember:** as Ms. Rivera, type a one-line note about Leo.
3. **Restart:** stop the backend and start it again. The note is still there, because memory lives in Cognee on disk.
4. **Plan:** as Mr. Chen, upload the 4th grade syllabus. With memory on, each unit lists who will struggle, which earlier skill is behind it, and what helped before, with sources. With memory off, Cubby gives only generic advice and makes no memory lookups.
5. **Did it help?** Upload the Unit 3 exam. Maya and Sam improved; Leo did not. Cubby writes a new plan for Leo that uses the note typed before the restart.
6. **How was this built?** Ask Cubby. It answers from our Entire decision checkpoint and cites its ID.

## How it uses memory (Cognee)
- One Cognee dataset per source: `student_tests`, `teacher_notes`, `skill_map`, `syllabus`, `teaching_results` and `build_history` (our Entire decision checkpoint).
- Answers are recalled from Cognee at runtime and every claim shows its source. Nothing is hard-coded or pre-computed.
- Memory lives on disk (`.cognee_system/`, `.data_storage/`), so it survives a restart.
- Memory is load-bearing: with empty memory Cubby says "Memory is empty. Load the sample data first." With memory off it can't name a single student.

## Run it
Setup (once), from the repo root:
```bash
uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python -r backend/requirements.txt
cp .env.example .env   # then add your key to .env in a text editor
cd web && npm install
```
Load the sample data into Cognee (once, takes about 2 minutes), then start both servers:
```bash
.venv/bin/python backend/memory_app.py load
./dev.sh
```
Open http://localhost:3000. More commands are in CLAUDE.md.

## Built with Entire
We built Cubby in a day with Claude Code sessions recorded by Entire. Commits link to checkpoints that hold the prompts and decisions behind them; some commits made during the day were not captured, so not every commit has a checkpoint. Our decision checkpoint is `01M9XV782J12WWGFZNFPPWZF7G` (why we merge with merge commits and never squash: squashing would break the link between commits and checkpoints). Open it with `entire checkpoint explain 01M9XV782J12WWGFZNFPPWZF7G`.

## Security (Snyk)
- Snyk code scan of our own code: 0 issues. Snyk scan of the web app's dependencies: 0 issues.
- Snyk scan of the backend's Python dependencies: 17 known issues (2 critical, 5 high, 9 medium, 1 low). All come in through Cognee's own dependencies (`orjson`, `litellm`, `httpx` and others), and no patched versions of the critical and high ones have been published. We have not yet checked how many of them apply to how we use these libraries; we will update this section with that.
- No keys are stored in the repo. The key is read from `.env`, which is gitignored.

## Time saved
Not measured yet. We will fill in "minutes by hand vs. seconds in the app" with real numbers from our timing on the day.
