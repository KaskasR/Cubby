# Partners and how we use them

The official problem statement (RULES.md) names three partners: **Cognee** (required), **Entire** (required) and **Snyk** (5% of the score). Every partner should do a real job that judges can see, never just appear in a logo list.

## Judging weights (from RULES.md)
Cognee depth 25% · Technical execution 25% · Real-world impact 20% · Entire 15% · Demo & storytelling 10% · Security 5%. Memory that feels bolted on is scored down.

---

## Cognee: the agent's memory (required, 25%)
**What it is:** an open-source AI memory platform. It turns data (text, docs, tickets, chat logs, code) into a knowledge graph plus a vector index, so an agent can find things by meaning and by relationship. Docs: docs.cognee.ai.

**Its four operations:**
- `remember`: store data and build the graph.
- `recall`: query memory, automatically routed to the best search strategy.
- `improve`: refine memory from feedback.
- `forget`: remove data.

`session_id` gives fast per-conversation memory that syncs into the permanent graph. There are also a Cognee MCP server, a local graph UI (`cognee-cli -ui`) and a TypeScript client.

**How we use it:**
1. Two or more sample sources, one dataset each, loaded with `remember` in `backend/`.
2. Every agent answer calls `recall` at runtime, and the UI shows which source and dataset the answer came from.
3. Memory persists on disk, so the demo can restart the app and still answer from it.
4. If the spec has a feedback moment, a correction or rating feeds `improve` (bonus: memory that learns).
5. Our decision checkpoint excerpt (`data/checkpoint_<id>.md`) becomes a third dataset, so the app can answer how it was built (bonus).

**Setup:** Python 3.10+, `pip install cognee` (or `uv`), `cognee-cli demo` to check the install, then `.env` with `LLM_PROVIDER="openai"` and `LLM_API_KEY`. Pass the success check in RULES.md: load, quit, then ask in a fresh process.

## Entire: how we build (required, 15%)
**What it is:** it links coding-agent sessions to commits. Every commit of tracked Claude work gets a checkpoint (stored as git refs under `refs/entire/checkpoints/` and pushed with the code), holding the prompts, files and transcript behind it.

**How we use it:**
1. The repo starts from the organizers' starter repo and is mirrored on Entire. Each teammate clones it with `entire repo clone` and runs `entire enable` (Claude Code).
2. Small, frequent commits give each step its own checkpoint.
3. Each lane logs "Decision moments" in its notes. Lane C picks one real decision and builds the 30-second demo story from `entire checkpoint explain <id>`: what we tried, what we learned, what changed.
4. Stretch: that checkpoint excerpt goes into Cognee, so our app explains its own development.
5. Optional: open an Entire Trail with review agents and act on one finding (bonus).

**Commands:** `entire status`, `entire checkpoint list`, `entire checkpoint explain <id>` (`--full` for the transcript), `entire search "<query>" --compact`, `entire session resume <branch>`, `entire trail create` / `entire trail show`.

**Careful:** the repo and checkpoints are public, transcripts included. No secrets in any chat. Check `entire checkpoint explain <id> --full` before judging.

## Snyk: security (5%)
**What it is:** Snyk Studio, an MCP server that lets Claude scan our code (SAST) and our dependencies (SCA) and propose fixes. Judges may run `javiergarza-snyk/app-security-score` on our public repo. That tool scores out of 10 as 10 − (critical×3 + high×1 + medium×0.3 + low×0.1), and scores 0 if there are more than 10 findings above low.

**How we use it:** builders scan their lane at each milestone. Lane C scans the whole repo every pass and before submission. We fix all critical and high findings.

**Setup:** a free Snyk account with Snyk Code enabled (Settings → Snyk Code), connected to Claude Code with `npx -y snyk@latest mcp configure --tool=claude-cli`. Folder trust is a human click.

## Not partners at this event
Novita and AWS services aren't in the problem statement. Don't use them unless the organizers say otherwise.

---

## Questions to ask at kickoff (Person C)
1. Where's the starter repo link? Are OpenAI (or other LLM) credits provided?
2. Is a local demo fine for table judging, and how long do we get at the table (4:45)?
3. Where and how do we submit (form link)?
4. Is code from the morning setup, written before hacking started at 10:30, OK?
5. **To the Cognee team:** what would impress you most? Any gotchas with the Python SDK, or with using a provider other than OpenAI?
6. **To the Entire team:** does a teammate need anything beyond `entire repo clone` and `entire enable`? What makes a great decision checkpoint story?

Put the answers under "Kickoff answers" and push (PLAYBOOK prompt 5c), so every Claude sees them.

## Kickoff answers
(fill in on the day)

---

## Demo and submission checklist
- [ ] Fresh-start moment works live: restart, new conversation, and an answer that only memory could give.
- [ ] The UI shows the source or graph behind the answer.
- [ ] Before-and-after: without memory, the agent can't answer; with memory, it can.
- [ ] Decision checkpoint opened live, covering tried / learned / changed, with its ID ready for the submission form.
- [ ] Each partner named at the moment it does something, not on a logo slide.
- [ ] README has a "Built with" section (Cognee, Entire, Snyk), with one line on each one's job.
- [ ] Snyk full scan: no critical or high findings.
- [ ] Public repo is safe: no secrets in code, history or checkpoint transcripts; sample data only.
- [ ] Project summary written (problem, track, data sources and Cognee datasets, runtime memory use, Entire use, bonuses).
