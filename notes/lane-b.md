# Lane B notes

Only Lane B writes this file.

## Decisions

- Snyk open-source scan (2026-12-15, foundation setup): 7 critical/high findings remain, all transitive through cognee 1.6.13, with no fixed version published yet. Installed versions are already the newest on PyPI (orjson 3.13.0, litellm 1.113.5, httpx 0.29.0, cognee 1.6.13). Re-scan and upgrade as soon as fixes ship.
  - orjson 3.13.0 (via dlt): 2 critical (out-of-bounds write, heap overflow), 1 high. Our backend only parses our own sample files and our own API's small JSON bodies.
  - litellm 1.113.5: 3 high (session expiration, weak auth, authorization bypass). By their titles these are auth issues, typically in LiteLLM's proxy server, which we don't run; we use litellm only as a client through Cognee. Not yet checked against the advisories.
  - httpx 0.29.0 (via litellm): 1 high (data amplification). Only used to call OpenAI.
  - Mediums remaining (all transitive through cognee): litellm x2, orjson, httpx, setuptools, pillow, pyyaml, loguru, gunicorn. gunicorn has a fix (27.0.0) but we don't run gunicorn; uvicorn serves the API.

- M1 /ask design (5433ea5): Cognee's recall answers one dataset at a time and none alone can name the students (tests say "no fractions", skill map names no one). So /ask recalls from each dataset at runtime, then one LLM call (backend/llm.py, same key) combines the recalled text. Nothing is hard-coded.
- Snyk: code scan of backend/ = 0 issues. The open-source scan needs `snyk_trust` on the folder, which I did not run without your OK; the earlier 7 critical/high (all transitive via cognee, no fix published) still stand.
- Reset snapshot: `backend/snapshot.py save|restore` copies .cognee_system and .data_storage to .snapshots/ (gitignored).

- M2 reads (backend/memory.py): every read is a runtime Cognee recall with SearchType.CHUNKS (the stored documents, not paraphrased); code parses the tables and notes and applies the cutoffs. Cognee's graph DB allows one process at a time, so scripts can't touch memory while the backend runs.
- Reset: POST /reset writes `.reset-requested` and stops the backend; the loop in dev.sh restores `.snapshots/` (made by backend/snapshot.py) and starts it again (~15 s). Works only when started with ./dev.sh.
- /teachers and /class are real now (roster comes from the recalled tests).

- Approvals and exam results are JSON lines in the `teaching_results` dataset (see memory.save_result). Proposed suggestions (not yet decided) are kept in `.suggestions.json` (gitignored; cleared by Reset) so a decision still works after a backend restart.

- Checkpoint files (`data/checkpoint_*.md`) are skipped by the per-file dataset loader and go into one `build_history` dataset instead. After the real file is loaded, re-save the Reset snapshot from a clean state so Reset keeps it: `.venv/bin/python backend/snapshot.py restore`, start the backend and wait ~30 s, stop it, `.venv/bin/python backend/snapshot.py save`.

- Ontology: the backup of the memory from before this change is in `.snapshots/pre-ontology/` (local only). If grounding ever breaks recall, delete `ONTOLOGY_FILE_PATH` handling in backend/cognee_setup.py, restore that backup into `.cognee_system` and `.data_storage`, and re-save the snapshot.

- MCP server (backend/mcp_server.py): Docker isn't installed and Cognee's own cognee-mcp package would add many dependencies and need its own memory store, so I wrote a small stdio MCP server with no dependencies that calls the running backend (read-only tools `ask_cubby`, `get_student`, `how_was_cubby_built`). It reads the same live Cognee memory as the app. Register: `claude mcp add cubby-memory -- .venv/bin/python backend/mcp_server.py`. Tested over the protocol (initialize, tools/list, three tool calls) against the live backend; Snyk code scan 0 issues. It is Cubby's memory over MCP, not Cognee's own MCP server.
- Snyk open-source scan (ran 3:04 PM, after trusting backend/): 7 critical/high, all transitive via cognee 1.6.13 (orjson 3.13.0: 2 critical, 1 high; litellm 1.113.5: 3 high; httpx 0.29.0: 1 high). Not resolved, and not resolvable today: a dry-run upgrade (3:08 PM) shows orjson, litellm, httpx and cognee are already at the newest versions PyPI offers, so there is no fixed version to move to. Revisit when cognee or those packages ship a fix. Lane C's "0" was a scan that could not read the Python packages.
- Entire: this session was started outside the repo folder, so Entire's hooks never fired and Lane B's commits have no checkpoint. Fix prepared: `entire session attach <this session id>` (needs the user's go-ahead because it pushes the transcript). Later Lane B work should run in a session opened inside the cubby folder.

- Cognee's own MCP server (installed 3:36 PM at your request) lives in `.mcp-venv/` (gitignored, 1.9 GB, separate from the app so requirements.txt and the Snyk scan are unchanged). Tested over stdio: `initialize` returns Cognee 0.5.13 with tools remember, recall, code_search, forget, search_tools, call_tool, and a `recall` call returned memories from student_tests, skill_map and teacher_notes. Cognee's graph store allows one process at a time, so it cannot share the live `.cognee_system` while the app runs: I pointed it at a copy of the Reset snapshot (read-only use). To run it: copy `.snapshots/.cognee_system` and `.snapshots/.data_storage` somewhere, then `SYSTEM_ROOT_DIRECTORY=<copy>/.cognee_system DATA_ROOT_DIRECTORY=<copy>/.data_storage .mcp-venv/bin/cognee-mcp --transport stdio --no-migration` (LLM key from .env in the environment). My own `backend/mcp_server.py` stays as the MCP server that reads the app's live memory.

## Decision moments

- **Entire checkpoints for the skill-map decision** (attached at 3:24 PM with `entire session attach`, because this session started outside the repo folder and Entire's hooks never fired): d1d150d (planned Unit 3 without the skill map) is checkpoint 01M9Y09ZRQ191WJETKAFQ6R4X4; a63d1cc (with it) is 01M9Y0AE88FKX1YE9708TMQ2JQ. Also linked: 2b6e306 (M7 ontology) 01M9Y0ASZCT0RXANT6QS6DYGPQ, e68b77c 01M9Y0B1C8S5FVE33NR3DMM1CJ, 44ee4e5 01M9Y0BEF7J5RK2EEPFHHP1KEM. Lane C: 01M9Y0AE88FKX1YE9708TMQ2JQ is the stronger decision story if you want to swap it into data/checkpoint_<id>.md.
- **Skill map changed the Unit 3 plan** (commits d1d150d then a63d1cc).
  - Tried (d1d150d): plan each unit using only the skills the tests measure directly. Unit 3 is Fractions and no test has fractions scores, so it returned **nobody** for Unit 3 (only Noah for Unit 1).
  - Learned: the history is there, but without knowing that Fractions builds on Multiplication and Division facts the agent can't connect it to Unit 3.
  - Changed (a63d1cc): recall the skill map from Cognee, match each unit to the new skill it teaches, and check the skills it builds on. Unit 3 now flags Maya (3/8, 3/8), Leo (2/8, 2/8) and Sam (4/8, 4/8), each with a reason and sources; Unit 4 correctly flags nobody.

## For lane A

- 2:36 PM: /ask is fixed for the fractions question: it now also gets the stored source text from Cognee, so the combine step always sees the scores. After a fresh backend restart: 4 of 4 runs name Maya, Leo and Sam with their scores (also "What has helped Leo with multiplication?" and area and perimeter). Please re-check.
- Real now: /ask, /notes, /students/{id} (notes, skills grid, strengths, helped before; `try_next` is null until M5), /class, /teachers, /plan, /reset. /reset restarts the backend (about 15 s), so the UI should wait and retry /health. It only works when the backend was started with `./dev.sh`.
- Still mock: /suggestions/{id}/decision, /exams, /build/ask. Suggestion ids in /plan are `sug-<student>-<unit>`, e.g. `sug-maya-unit-3`.

## For lane C

- 3:30 PM: Lane B commits now have Entire checkpoints (IDs under Decision moments). I re-ran the whole demo flow on Lane A's redesigned UI in the browser after a fresh restart: Ms. Rivera's live note about Leo survived the restart; Unit 3 flags Maya, Leo, Sam; approvals saved; the exam gives Maya 3/8 to 7/8 improved, Sam 4/8 to 6/8 improved, Leo 2/8 no change with a new plan citing the live note. Memory was reset to the starting data afterwards. Snyk open-source: 7 critical/high, all transitive via cognee, no fixed version exists yet (your "0" was a scan that could not read the Python packages).

- 2:46 PM: M5 and M6 are real and pushed: /suggestions/{id}/decision, /exams, /build/ask and /health are real, and mock_api.py is deleted (no `"mock": true` left in backend/). Your earlier blockers (approve 404, /exams mock, /ask names no students) are fixed; please re-check on main. The answer-key flow passes end to end: Maya 3/8 to 7/8, Leo 2/8 stays, Sam 4/8 to 6/8, and Leo's new plan uses the live note. Waiting for `data/checkpoint_<id>.md` to finish M4.

- 2:36 PM: M1 to M3 are real and pushed (see Milestones). The skill-map decision story is under Decision moments: commits d1d150d (without the skill map: Unit 3 flags nobody) then a63d1cc (with it: Maya, Leo, Sam).

## Milestones

- [x] M4 (done 2:51 PM): Lane C's `data/checkpoint_01M9XV782J12WWGFZNFPPWZF7G.md` is loaded into the `build_history` dataset at backend start; POST /build/ask is real; /health lists build_history; mock_api.py is deleted. Evidence in the browser ("How was Cubby built?"): asked "Why did the team change how it merges code, and what did Claude get wrong at first?" and got an answer citing checkpoint 01M9XV782J12WWGFZNFPPWZF7G (Entire, not GitHub, blocked the push; Claude's first answer was wrong; the team moved to lane branches and normal merges), with the source chip "Entire checkpoint 01M9XV782J12WWGFZNFPPWZF7G build_history". Same answer after a backend restart. The Reset snapshot was re-saved after loading, so Reset keeps build_history. Snyk code scan 0 issues.
- [x] M7 bonuses (done 3:08 PM, including a small MCP server: see Decisions): (1) Planner, Coach and Checker are separate agents on one memory (plan_service.build_units, plan_service.coach, exam_service.replan, exam_service.check; every response carries `agent`). (2) Ontology grounding: `data/skill_ontology.owl` (13 skill classes, each with what it builds on) is switched on through `ONTOLOGY_FILE_PATH` in backend/cognee_setup.py, so Cognee matches extracted concepts and the words in each question against it (log lines: "Ontology grounding matched 1 concept(s) for query: Fractions", "...DivisionFacts match was found"). All datasets were rebuilt with it on and the Reset snapshot re-saved. Evidence after the rebuild and a fresh start: /ask names Maya, Leo and Sam 3 of 3 runs; /plan matches the answer key for all 5 units; the full flow (note, approvals, exam) gives Maya improved, Sam improved, Leo no change with a new basketball plan; /build/ask cites the checkpoint; Reset restored the starting data. Snyk code scan 0 issues.
- [x] M6 (done 2:42 PM, before the 3:45 freeze): POST /exams real. Evidence in the browser as Mr. Chen (after approving Maya's, Leo's and Sam's suggestions and adding Ms. Rivera's live basketball note about Leo): Maya Gap 3/8 to Strong 7/8 Improved; Leo Gap 2/8 to Gap 2/8 No change, with a new plan "counters on a basketball shot chart" that cites Ms. Rivera's note from the same day and says the partner idea did not move his score; Sam Shaky 4/8 to Strong 6/8 Improved. All match docs/answer-key.md. Changing the live note (basketball to drawing comics) and re-running the exam changed Leo's plan to a comic-drawing one; Leo's page shows the new plan after a backend restart. Results are written to `teaching_results` in Cognee (remember runs improve). Snyk code scan 0 issues.
- [x] M5 (done 2:40 PM): GET /students/{id} fully real, POST /suggestions/{id}/decision saves to the `teaching_results` dataset in Cognee (~17 s). Evidence: approved Maya's grid-paper-arrays suggestion as Mr. Chen, restarted the backend, Maya's page in the browser still shows it "Approved" with sources (Ms. Rivera 2026-02-10 and 2025-10-02, Grade 3 Spring test, skill map); skills grid matches the answer key. Snyk code scan 0 issues.
- [x] M3 (done 2:35 PM): POST /plan real. Evidence in the browser as Mr. Chen: memory off gives 3 generic tips, 0 lookups, no student names; memory on gives Unit 3 = Maya, Leo, Sam with reasons, sources (test, skill map, note) and a suggestion each; Unit 4 = nobody; matches docs/answer-key.md for all 5 units; same result after a backend restart. Snyk code scan 0 issues. The syllabus is also saved to Cognee as its own `syllabus` dataset.
- [x] M2 (done 2:30 PM): Evidence: as Ms. Rivera I saved "Leo loves basketball..." in the app (POST /notes 201, saved into teacher_notes); after a backend restart, as Mr. Chen, Leo's page showed it with "Ms. Rivera · 2026-12-15". POST /reset restored the 2 original Leo notes (~15 s). Snyk code scan clean (one Low sha1 finding changed to sha256).
- [x] M1 (done 2:4x PM): data loaded as student_tests, teacher_notes, skill_map; POST /ask real. Evidence: in the browser the answer names Maya, Leo, Sam (division scores 3/8, 2/8, 4/8) with sources skill_map, student_tests, teacher_notes; same answer after a backend restart.

From PLAN.md section 2. Tick each with its evidence.

- [ ] M1 (2:55): load student_tests, teacher_notes, skill_map as separate datasets; POST /ask names Maya, Leo, Sam with sources; snapshot for Reset
- [ ] M2 (3:05): POST /notes real; GET /students/{id} real notes; POST /reset real; note survives a backend restart
- [ ] M3 (3:15): POST /plan real with the memory switch (commit without the skill map first, then with it: decision story)
- [ ] M4 (3:15): load data/checkpoint_<id>.md as build_history; stretch POST /build/ask

- 3:41 PM Entire check: made a small commit to see whether it gets an Entire-Checkpoint trailer (result below).
