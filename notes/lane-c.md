# Lane C notes

Only Lane C writes this file.

## Decisions

- Snyk: code scan of whole repo = 0 issues. Open-source (SCA) scan via the MCP = 0 issues, but Lane B's own earlier CLI scan logged 7 critical/high transitive Cognee findings (orjson, litellm, httpx). Treat MCP result as unconfirmed; estimate the score from Lane B's list.
- Pass 1 (2:20 PM): only plan, spec, mocks and the starter backend are on main. No product feature is real yet, so most checks below are "not testable yet", not "failed".

## Pass 1 results (2026-12-15 ~2:25 PM, main @ 5936f97)

Must-haves: 1 two datasets: PARTIAL (loader makes one dataset per data/*.md; builders' data is student_tests, teacher_notes, skill_map, so that will pass once loaded; not yet loaded). 2 runtime recall: PASS in code (`/ask` calls cognee.recall). 3 fresh start: NOT TESTED (no .env in my checkout, no real endpoints). 4 Entire: PASS (14 checkpoints). 5 load-bearing: NOT TESTED.

Build: `npm run build` and `npm run lint` pass. Backend imports fine.

## Demo blockers

- Server on :8000 (pid 94544, not started by me) is STALE: /health lists datasets incident_note and support_ticket, and /students/leo returns 404. Anyone demoing against it sees old starter data. Restart it from latest main before every test.
- No real endpoints beyond /ask yet: /notes, /students/{id}, /plan, /reset, /exams are mocks (all marked "mock": true). Mocks must be gone by 3:15 (mock_api.py header).

## For lane A

- M1-M6 all unticked; web is still the placeholder page. Nothing to click through yet.

## For lane B

- M1-M4 unticked. /ask still answers from starter incident data: asked "Who will struggle with Unit 3?" and got a no-context answer (this is the correct empty-memory behaviour, but it proves the stale server has no class data).
- Open Snyk items from your notes remain (orjson 2 critical, litellm 3 high). Re-scan after any cognee bump.

## For the team (Lane C-owned files)

- RULES.md "Our feature freeze" needs to say 3:45 (Lane A asked). To do next pass.

## Decision moments (shortlist of candidates for build_history checkpoint)

1. 01M9XWDS58R2DR86WYH335Q8DN "Yes, move to 3:45": freeze moved, exam check and Leo's new plan brought into scope.
2. 01M9XV782J12WWGFZNFPPWZF7G / 01M9XTT798EBJ944QHJE4K7J5B: Cognee set up with memory on local disk (what makes the fresh-start demo possible).
3. 01M9XTT798EBJ944QHJE4K7J5B scan checkpoint: Snyk fix of web deps (shadcn to devDependencies).
Waiting for the skill-map commit (Lane B M3) as the stronger "decision story".

## Privacy check of checkpoints (6 newest read in full)

- No API keys, passwords or tokens found.
- Heads-up: checkpoint headers show a teammate's full name and personal email, and transcripts contain local paths like /Users/<name>/Desktop/cubby. These are public. Not a secret, but private-ish; decide if that is OK.
