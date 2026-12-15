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

## Decision moments

## For lane A

## For lane C

## Milestones

- [x] M2 (done 2:30 PM): Evidence: as Ms. Rivera I saved "Leo loves basketball..." in the app (POST /notes 201, saved into teacher_notes); after a backend restart, as Mr. Chen, Leo's page showed it with "Ms. Rivera · 2026-12-15". POST /reset restored the 2 original Leo notes (~15 s). Snyk code scan clean (one Low sha1 finding changed to sha256).
- [x] M1 (done 2:4x PM): data loaded as student_tests, teacher_notes, skill_map; POST /ask real. Evidence: in the browser the answer names Maya, Leo, Sam (division scores 3/8, 2/8, 4/8) with sources skill_map, student_tests, teacher_notes; same answer after a backend restart.

From PLAN.md section 2. Tick each with its evidence.

- [ ] M1 (2:55): load student_tests, teacher_notes, skill_map as separate datasets; POST /ask names Maya, Leo, Sam with sources; snapshot for Reset
- [ ] M2 (3:05): POST /notes real; GET /students/{id} real notes; POST /reset real; note survives a backend restart
- [ ] M3 (3:15): POST /plan real with the memory switch (commit without the skill map first, then with it: decision story)
- [ ] M4 (3:15): load data/checkpoint_<id>.md as build_history; stretch POST /build/ask
