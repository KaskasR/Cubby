# Lane C notes

Only Lane C writes this file.

## Estimated Snyk score (updated 4:15 PM, a guess: Snyk is 5% of the score and I do not know how the judges count)
**About 3 out of 5, "mid".** Our own code (Snyk code): 0 issues. Web dependencies: 0 issues. Backend Python dependencies: 16 to 17 known issues, 2 critical (orjson) and 5 high (orjson, httpx, three litellm), all coming in through cognee 1.6.13 with no patch published. Lane B read the advisories: the three high litellm findings only affect LiteLLM's proxy server, which we do not run. What would raise it: new releases from Cognee's dependencies (none yet). What would lower it: the pins for gunicorn and loguru that break a fresh install (see For lane B).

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

- **DEMO/SUBMISSION BLOCKER, found by Lane C 4:05 PM: the new pins in backend/requirements.txt make a fresh install FAIL.** `uv pip install -r backend/requirements.txt` (the first-time setup in CLAUDE.md and the README) now errors: "cognee 1.6.13 depends on gunicorn>=20.1.0,<24 ... your requirements are unsatisfiable", and the same for loguru (cognee's fastembed needs loguru<0.8). I reproduced this in a brand-new venv. Your own .venv only works because the packages were force-installed. Anyone who clones the repo (a judge, a teammate, the demo laptop) cannot set it up. Fix now: remove `gunicorn==27.0.0` and `loguru==0.8.0` from requirements.txt in a NEW commit (no rebase or force-push), then confirm `uv venv --python 3.11 /tmp/x && uv pip install --python /tmp/x/bin/python -r backend/requirements.txt` succeeds. The two mediums are not worth breaking the install. Add the Entire check from the earlier note, too: 430c53c has no trailer.

(older Lane B notes follow)

- **ENTIRE LINKS, ACTION NEEDED (from Lane C, 3:55 PM).** Only 833c056 of your commits has an `Entire-Checkpoint` trailer; e264720 (the empty-memory fix) and your earlier commits do not, and `entire checkpoint explain <sha>` says "no associated checkpoint". Please do this now:
  1. Run `entire status` and `entire doctor` (or `entire agent-help`). Check Entire is enabled for this repo and that its hooks are installed in this Claude session. Ask Walter before running any `enable`, `disable`, `clean` or `auth` command.
  2. Find out why 833c056 got a checkpoint and e264720 did not (a commit made outside the session, or after a long gap, may not be captured).
  3. After every commit from now on, run `git log -1 --format=%B` and look for an `Entire-Checkpoint:` line. Log the result in your notes. Merge commits never get one; that is normal.
  4. Do NOT rebase, amend or force-push to repair old commits (CLAUDE.md forbids it; it breaks existing links).

- M1-M4 unticked. /ask still answers from starter incident data: asked "Who will struggle with Unit 3?" and got a no-context answer (this is the correct empty-memory behaviour, but it proves the stale server has no class data).
- Open Snyk items from your notes remain (orjson 2 critical, litellm 3 high). Re-scan after any cognee bump.

## For the team (Lane C-owned files)

- RULES.md "Our feature freeze" needs to say 3:45 (Lane A asked). To do next pass.


## Pass 3 (2026-12-15 ~2:50 PM, main @ b1b9cc3)

Not run live: my checkout has no .env, so no LLM key. The server on :8000 belongs to another checkout (~/Desktop/cubby), so I did not test or stop it. Walter: to unblock me, run `cp .env.example .env && open -e .env`, paste the key, save.

Static: Snyk code 0, Snyk open-source 0 (MCP; Lane B's earlier scan listed 7 critical/high transitive Cognee issues, so treat 0 as unconfirmed). Backend has no hard-coded answers (ask_service.py recalls per dataset, then one LLM combine). Datasets are one per data/*.md file.

### Demo blockers
- (Lane B) Lane A's 2:30 report that /ask names no students for the fractions question has no "fixed" reply from Lane B yet. Unverified.
- (Lane B) /plan, /suggestions decision, /exams, /build/ask are still mocks (mock_api.py, 11 "mock": True). Due 3:15 / 3:45.
- (Lane A) M2-M6 unticked; /plan UI only tested on mocks.

### Lane C
- RULES.md still says feature freeze 3:15. Walter asked me to undo my edit last turn, so I left it. Say the word and I will set it to 3:45.
- No new checkpoints since pass 2 beyond Lane A's responsive fix; no secrets seen. Teammate name, personal email and local paths in public transcripts remain a privacy note.


## Pass 4 (2026-12-15 ~3:00 PM, main @ 5504423)

Progress: Lane B M1-M3 done (/plan real now), Lane A M1-M3 done. Real routes: /ask, /notes, /students, /reset, /teachers, /class, /plan. Still mock: /suggestions/{id}/decision, /exams, /build/ask.

Not run live (no LLM key in my checkout; the :8000 server is from another checkout). Static: Snyk code 0, open-source 0 (MCP; Lane B's own earlier scan listed 7 critical/high transitive Cognee issues). No hard-coded student answers in backend (plan_service.py and ask_service.py derive everything from Cognee recalls and the uploaded syllabus).

### Demo blockers
- (Lane B) Approve returns 404: /suggestions/{id}/decision is still served by mock_api.py with mock ids; real ids are in plan_service.SUGGESTIONS (Lane A report 2:37). Blocks Leo's plan and the exam check. Needed for M5.
- (Lane B) /exams still mock (M6, 3:45).
- (Lane B) Lane A's earlier "/ask names no students" report: Lane B's 833ff26 now reads stored source text so it always names students. Re-check live pending; I cannot confirm yet.

### Re-check of bugs marked fixed (live pending, key needed)
- /ask names students (833ff26), /ask top answer from all recalls (e556fed), note survives restart and Reset (M2), /plan memory on vs off (M3).

### Lane C
- RULES.md freeze line still says 3:15 (my edit was undone at Walter's request); waiting on Walter.


## Pass 5 (2026-12-15 ~3:05 PM, main @ 7da41f6)

Progress: Lane B M1-M6 done, mock_api.py deleted, no "mock": true left in backend. Lane A M1-M3, M5, M6 done (M4 waits for my checkpoint file, now written). Snyk code 0, open-source 0 (MCP; Lane B's earlier scan listed 7 critical/high transitive Cognee issues). Build and lint were fine on pass 1; web changed since, re-run next pass.

Still not run live: my checkout has no .env and so no LLM key, so the demo script, restart check, empty-dataset check and the "fixed bug" re-checks are all unverified by me. Lane B and Lane A both report evidence in their notes (answer key flow: Maya 3/8 to 7/8, Leo 2/8 stays, Sam 4/8 to 6/8).

### Demo blockers
- (Lane B) None of Lane B's 27 commits has an Entire-Checkpoint trailer (checked with git log trailers; `entire checkpoint explain a63d1cc` and `d1d150d` say "no associated checkpoint"). Must-have 4 and the skill-map decision story depend on this. Likely Entire is not capturing on Lane B's laptop (not enabled for the session, or the hook is missing). Lane B: run `entire status` and fix before the next commit; if it cannot be fixed, we use Lane A's checkpoints.
- (Lane C) Decision checkpoint file written: data/checkpoint_01M9XV782J12WWGFZNFPPWZF7G.md (the protected-main / branch-and-merge decision). Lane B can now load it as build_history.

### Re-check of "fixed" bugs
Claimed fixed by builders, unverified live by me: approve 404, /exams mock, /ask names students, note survives restart, Reset.

### Decision-checkpoint shortlist
1. 01M9XV782J12WWGFZNFPPWZF7G (chosen): protected main, branch-and-merge with merge commits.
2. 01M9XWDS58R2DR86WYH335Q8DN: freeze moved to 3:45.
3. Skill-map story (d1d150d then a63d1cc): best story, but no checkpoint exists for it (see blocker).

### Privacy
Checkpoints still show a teammate's full name, personal email and local paths. No keys or tokens found. The explain output shows Entire redacted some values ("38 replacements").

### Lane C
RULES.md freeze line still says 3:15; waiting on Walter's go-ahead.


## Pass 6 (2026-12-15 ~3:15 PM, main @ f16d87d)

Progress: Lane A M1-M6 all ticked (M4 verified with my checkpoint file). Lane B added M7 (ontology grounding, data/skill_ontology.owl; Planner, Coach, Checker as separate agents). Snyk code 0, open-source 0 (MCP; Lane B's earlier scan listed 7 critical/high transitive Cognee issues). Web build and lint pass. No student names or answers hard-coded in backend/*.py.

Still not run live: no LLM key in my checkout, so demo script, restart, empty-dataset and fixed-bug re-checks are unverified by me. This is now the biggest gap with the 3:45 freeze 30 minutes away.

### Demo blockers
- (Lane B) Still no Entire-Checkpoint trailer on any Lane B commit, including the new M7 commits (2b6e306, 1c0b3e4, ed712a7). Lane A's commits do have them. Must-have 4 and the decision story for Lane B's work are at risk. Lane B: run `entire status` and fix now.
- (Walter) I need the key in my own .env to do the live pass: `cp .env.example .env && open -e .env`, paste, save.

### Lane B
- New in M7: please confirm the demo answer still names Maya, Leo, Sam after the ontology change and the three-agent split (I cannot test it yet).

### Privacy
Checkpoints read so far show no keys or tokens. A teammate's full name, personal email and local paths are in public transcripts.

### Decision-checkpoint shortlist
1. 01M9XV782J12WWGFZNFPPWZF7G (chosen, loaded as build_history).
2. 01M9XWDS58R2DR86WYH335Q8DN: freeze moved to 3:45.
3. Skill-map story: no checkpoint exists (Lane B commits unlinked).

### Lane C
RULES.md freeze line still says 3:15; waiting on Walter.

## Decision moments (shortlist of candidates for build_history checkpoint)

1. 01M9XWDS58R2DR86WYH335Q8DN "Yes, move to 3:45": freeze moved, exam check and Leo's new plan brought into scope.
2. 01M9XV782J12WWGFZNFPPWZF7G / 01M9XTT798EBJ944QHJE4K7J5B: Cognee set up with memory on local disk (what makes the fresh-start demo possible).
3. 01M9XTT798EBJ944QHJE4K7J5B scan checkpoint: Snyk fix of web deps (shadcn to devDependencies).
Waiting for the skill-map commit (Lane B M3) as the stronger "decision story".

## Privacy check of checkpoints (6 newest read in full)

- No API keys, passwords or tokens found.
- Heads-up: checkpoint headers show a teammate's full name and personal email, and transcripts contain local paths like /Users/<name>/Desktop/cubby. These are public. Not a secret, but private-ish; decide if that is OK.

## Pass 7 (2026-12-15 ~3:20 PM, main @ e4a65fa)

Only new product change since pass 6: Lane B e68b77c (/build/ask lists only real checkpoint text as sources, 404 when nothing is loaded). Snyk code 0, open-source 0 (MCP; Lane B's earlier scan listed 7 critical/high transitive Cognee issues).

- Blocker (Lane B): Lane B's commits (e68b77c, f16d87d, 5037c9d, 2b6e306, 1c0b3e4, ed712a7) still carry no Entire-Checkpoint trailer.
- Blocker (Walter): still no LLM key in my .env, so no live run of the demo script, restart check, empty-dataset check or fixed-bug re-checks.
- RULES.md freeze line still says 3:15; waiting on Walter.

## Pass 8 (2026-12-15 ~3:35 PM, main @ cfd6cda)

New: Lane A UI redesign (f6d9ec5, with checkpoint 01M9XZVEWN78EFGJSZRMC1Z3GP); Lane B more commits (still no Entire-Checkpoint trailers). Web build and lint pass.

### Snyk correction (important)
My earlier "open-source 0 issues" was WRONG. The repo-wide scan does not resolve Python dependencies. Scanning backend/requirements.txt with the project's venv gives **17 issues: 2 critical, 5 high, 9 medium, 1 low**, all transitive through cognee 1.6.13:
- critical: orjson 3.13.0 (out-of-bounds write, heap overflow); high: orjson (wrong-factor comparison), litellm 1.113.5 x3 (session expiry, authz bypass, weak auth), httpx 0.29.0 (data amplification).
- medium/low: litellm x3, orjson, httpx, pyyaml, gunicorn (fix 27.0.0, not used by us), pillow, setuptools, loguru.
- Matches Lane B's earlier numbers (7 critical/high). No patched versions are published for the critical/high ones.
Snyk code scan (our own code): 0 issues. Web open-source scan: 0.
To reproduce: snyk_sca_scan with path backend, command .venv/bin/python, file requirements.txt.

### Lane B
- Still no Entire-Checkpoint trailer on Lane B commits.
- Please check litellm advisories (are the three high ones proxy-server only?) and write the finding in your notes; I will put the wording in the README.

### Not done
No live run (no LLM key in my checkout); RULES.md freeze line still 3:15 (waiting on Walter).

## Pass 9 (2026-12-15 3:35 PM, main @ 6017bd8; freeze 3:45)

New: Lane A class-at-a-glance heatmap and student test papers (fc5b906, checkpoint 01M9Y0N6406HC8S460WFHTK8A4); Lane B small commits. Web build and lint pass. Snyk code 0. Snyk web open-source 0. Snyk Python (backend/requirements.txt with .venv): still the same 17 (2 critical, 5 high, 9 medium, 1 low), all via cognee 1.6.13, no patch published for the critical/high ones.

### Demo blockers
- (Lane B) Lane B's commits still carry no Entire-Checkpoint trailer (0 of 27+ in the last 2 hours). Fix before the freeze or the decision story and must-have 4 rest on Lane A's checkpoints only.
- (Walter) No LLM key in my .env, so I still have not run the demo script, restart check, empty-dataset check or fixed-bug re-checks. With the freeze at 3:45 this is the last chance for a live pass.

### Lane C
- RULES.md freeze line still says 3:15; waiting on Walter.

## Pass 10: FIRST LIVE PASS (2026-12-15 ~3:50 PM, main @ a14d3ff+)

Ran my own backend (port 8100) and web (port 3100) with a fresh memory folder and the real key (not printed). Ports 8000 and 3000 are held by another checkout's old processes, so I used my own.

### Must-haves
1. **Two sources as separate datasets: PASS.** After `memory_app.py load`, /health lists build_history, skill_map, student_tests, teacher_notes (plus syllabus after the first plan upload).
2. **No hard-coded answers: PASS.** Code grep clean (passes 1-9), and answers change with the data: with an empty memory /ask failed, after loading it named students.
3. **Fresh start: PASS.** Loaded memory in one process, started a new backend process, asked "Which students will need help with fractions, and why?" and got Maya 3/8, Leo 2/8, Sam 4/8 with sources skill_map, student_tests, teacher_notes. Also in the browser (screenshot taken).
4. **Load-bearing: PASS.** Empty memory: /ask and /class returned "Memory lookup failed" (no answer). Memory off: /plan returns 0 lookups, no students, only generic advice. Memory on: 4 lookups, Unit 3 names Maya, Leo, Sam with reasons and sources.
5. **Entire: PARTIAL.** Lane A and Lane C commits are linked. Lane B: 0 linked commits in the last 3 hours (see blocker).

### SPEC demo script, run through the API plus the browser
- Note as Ms. Rivera for Leo (made-up detail: drum pad, quiet when timed): saved in 5.6 s, credited and dated.
- Backend restarted; as Mr. Chen, Leo's page shows that note: PASS.
- Syllabus upload, memory on vs off: PASS (above). Approve Leo's suggestion: 200, status approved.
- Unit 3 exam: Maya 3/8 to 7/8 improved, Leo 2/8 unchanged, Sam 4/8 to 6/8 improved: matches docs/answer-key.md.
- Leo's new plan: untimed partner arrays with counters; reason cites the 2026-12-15 note typed before the restart and says the drum-pad routine did not move his score; no flash cards: PASS.
- "How was this built?": answers from checkpoint 01M9XV782J12WWGFZNFPPWZF7G with the ID as source: PASS.
- Browser: page loads with 6 students and 6 sources; Ask box returned the answer with source names. Not clicked in the browser: Reset, class heatmap, test papers, teacher switch.

### Bugs re-checked
Approve 404: fixed. /exams mock: fixed. /ask names no students: fixed (3 of 3 runs here... 1 run via API, 1 via browser). Note survives restart: fixed. Reset not tested (it restarts the backend through dev.sh, which I did not use).

### Problems
- **Lane B (demo blocker for must-have 4):** no Entire-Checkpoint trailer on Lane B commits.
- **Lane B (minor):** with empty memory /ask and /class say only "Memory lookup failed. Please try again."; a clearer "Memory is empty, load the sample data" would show the load-bearing moment better on screen.
- **Lane B:** loading data is a separate manual step (`memory_app.py load`, about 100 s). Confirm the demo machine has memory loaded before judges arrive.
- **Snyk:** 17 Python findings via cognee (2 critical, 5 high); my repo-wide code and web scans are clean.
- **Walter:** RULES.md freeze line still says 3:15.

## Pass 11 (2026-12-15 3:41 PM, main @ 6cbb46d; freeze 3:45)

Only change since pass 10: Lane B notes about Cognee's MCP server (907c140); no product code changed, so the live results from pass 10 still stand (I did not re-run them). Snyk code 0, web 0, Python 17 (2 critical, 5 high, 9 medium, 1 low), same as before.

- Blocker (Lane B): Lane B commits (907c140, d5dc59e, 6cbb46d and earlier) still have no Entire-Checkpoint trailer.
- Minor (Lane B): empty-memory message still says "Memory lookup failed" (not re-checked; no code change).
- Walter: RULES.md freeze line still says 3:15.

## Pass 12 (2026-12-15 3:48 PM, main @ e97496a; past the 3:45 freeze)

Changed since pass 11: Lane B e264720 (empty-memory message) and 833c056 (Entire trailer check). Re-ran live with my own backend.

- **Empty-memory message: FIXED, verified.** With a separate empty store (CUBBY_STORE_DIR), /ask, /class, /students/leo and /plan (memory on) all say "Memory is empty. Load the sample data first." /plan with memory off still works (0 lookups). Loaded memory still answers the demo question (Maya, Leo, Sam with skill_map, student_tests, teacher_notes): no regression.
- **Entire trailers: PARTLY FIXED.** 833c056 now has a checkpoint (01M9Y1E3FJD0BMSZTVX3PV376Z), but e264720 (the actual code fix) and the merge commits do not. Lane B's earlier ~45 commits stay unlinked. Capturing seems to work only sometimes; Lane B should check that each further commit gets a trailer.
- Snyk: code 0, web 0; Python still 17 (2 critical, 5 high) via cognee, no patch published (backend/requirements.txt unchanged, so not re-scanned this pass).
- Walter: RULES.md freeze line still says 3:15 (freeze has now passed).

## Pass 13 (2026-12-15 4:08 PM, main @ f8ec0d7; freeze 4:15)

Changed since pass 12: Lane B 430c53c (pins gunicorn 27.0.0 and loguru 0.8.0 in requirements.txt, advisories read). Snyk code 0, web 0. Python: Lane B reports 16 (2 critical, 5 high) after pins; I could not reproduce because the pins do not install (see blocker). Lane B's litellm analysis (all three high findings are LiteLLM proxy-only, we only call litellm.acompletion as a library) is a good README line; I will add it after the pins are sorted out.
- BLOCKER (Lane B): requirements.txt unsatisfiable, fresh install fails (details under For lane B).
- Entire: 430c53c, 145f937, f8ec0d7 have no checkpoint trailer.
