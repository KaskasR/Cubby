# Lane B notes

Only Lane B writes this file.

## Decisions

- Snyk open-source scan (2026-12-15, foundation setup): 7 critical/high findings remain, all transitive through cognee 1.6.13, with no fixed version published yet. Installed versions are already the newest on PyPI (orjson 3.13.0, litellm 1.113.5, httpx 0.29.0, cognee 1.6.13). Re-scan and upgrade as soon as fixes ship.
  - orjson 3.13.0 (via dlt): 2 critical (out-of-bounds write, heap overflow), 1 high. Our backend only parses our own sample files and our own API's small JSON bodies.
  - litellm 1.113.5: 3 high (session expiration, weak auth, authorization bypass). By their titles these are auth issues, typically in LiteLLM's proxy server, which we don't run; we use litellm only as a client through Cognee. Not yet checked against the advisories.
  - httpx 0.29.0 (via litellm): 1 high (data amplification). Only used to call OpenAI.
  - Mediums remaining (all transitive through cognee): litellm x2, orjson, httpx, setuptools, pillow, pyyaml, loguru, gunicorn. gunicorn has a fix (27.0.0) but we don't run gunicorn; uvicorn serves the API.

## Decision moments

## For lane A

## For lane C

## Milestones

From PLAN.md section 2. Tick each with its evidence.

- [ ] M1 (2:55): load student_tests, teacher_notes, skill_map as separate datasets; POST /ask names Maya, Leo, Sam with sources; snapshot for Reset
- [ ] M2 (3:05): POST /notes real; GET /students/{id} real notes; POST /reset real; note survives a backend restart
- [ ] M3 (3:15): POST /plan real with the memory switch (commit without the skill map first, then with it: decision story)
- [ ] M4 (3:15): load data/checkpoint_<id>.md as build_history; stretch POST /build/ask
