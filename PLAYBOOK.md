# Hackathon playbook: Agentic AI Hackathon 2.0 (Tue Dec 15, AWS Builder Loft SF)

**The challenge:** build an agent that remembers. **Cognee** is its memory, and **Entire** links our Claude sessions to our commits. Read the summary at the top of RULES.md first (2 minutes). It has the five must-haves, the judging weights and what to submit.

**The day's hard times:**
- Hacking starts at 10:30.
- The first checkpoint is due within 15 minutes of that.
- **Feature freeze at 3:45** (moved from 3:15 by the team).
- **Submit by 4:15** (it closes at 4:30).
- Judging at our table at 4:45.

## How this works, in one paragraph
Each of us runs Claude Code in the Claude desktop app (Code tab), in Auto mode, on our own clone of one **public** repo made from the organizers' starter repo. Claude does all the git work. Entire records every Claude session and links it to the commits it made. The app runs locally for the demo:
- a Python backend that uses Cognee for memory
- a web UI that shows each answer and the memory behind it

We agree on an idea and write a one-page idea doc while Person A's Claude does the setup. Then Claude turns the doc into SPEC.md, plans the build (PLAN.md), and the three lanes start:
- **Lane A** builds what the user sees.
- **Lane B** builds the agent's brain and memory.
- **Lane C** checks everything, owns the Entire story and prepares the demo and submission.

**Never paste a key into a Claude chat.** The repo and our Claude transcripts are public.

## Who does what
| | Person A ("driver") | Person B | Person C |
|---|---|---|---|
| **Their Claude** | Lane A: the web UI (`web/`): screens, flow, and showing the memory behind each answer | Lane B: the backend and memory (`backend/`, `data/`): Cognee datasets, recall, fresh-start memory, feedback, the agent's logic | Lane C: quality & demo. Guards the five must-haves, runs Snyk, picks and writes up the Entire decision checkpoint, writes the README and project summary. Never edits product code. |
| **The human** | Gets the repo onto Entire and runs setup; product calls | Starts the shared idea doc; product calls; tests the app | Kickoff questions, keeps time (idea session, freeze, submit), owns the demo script, pitch and submission form |

---

## Today, from now

| Time | Person A | Person B | Person C |
|---|---|---|---|
| **Now, during kickoff** | Get the starter repo link. Connect the repo to Entire: follow the mentors' walkthrough, or run **prompt 0**. | Make a shared Google Doc from IDEA-TEMPLATE.md Part 2. Ask the organizers whether there are OpenAI credits. | Ask the kickoff questions in SPONSORS.md. Note the answers in the idea doc. |
| **10:30–10:45** | **Prompt 1: the first checkpoint** (new session in the repo folder). Have B or C open it on Entire. Then **prompt 1b** (setup), which runs while you brainstorm. | Open the checkpoint on Entire when A asks. Then start the idea session. | Same. Runs the idea-session clock. |
| **10:45–11:30** | Idea session (join once 1b is running). When 1b finishes, run **prompt 1c** (teammate guides) and send the OpenAI key to B and C privately. | **Idea session, hard stop at 11:30** (agenda in IDEA-TEMPLATE.md) | Idea session |
| **11:30–11:45** | **Prompt 2:** idea doc → SPEC.md, all three answering gap questions (new session, Opus 5.5) | (together) | (together) |
| **11:45–12:05** | **Prompt 3:** the plan (same session, Plan mode, Opus 5.5). Tell B and C when it's ready. | Follow SETUP-LANE-B.md, Steps 1–3 | Follow SETUP-LANE-C.md, Steps 1–3, then prompt 5c with the kickoff answers |
| **~12:05–3:45** | Lane A: one `/goal` (prompt 4) runs through all your milestones. Test the app while it works. Lunch at 1:00; Claude keeps going. | Lane B: same, from Step 4 of your guide | Lane C: the `/loop` quality pass (prompt 4). **About 2:00: prompt 4c** (pick the decision checkpoint). Work on the pitch. |
| **3:45** | **Feature freeze** (prompt 7) | Feature freeze | Call the freeze. **Prompt 8** (final pass + README). |
| **3:45–4:15** | Fix what C reports. Rehearse. | Same | **Prompt 9** (demo script), rehearse twice, record a backup video. **Prompt 10** (project summary), then **submit the form yourself by 4:15.** |
| **4:45** | Judging at our table | | |

---

## Prompts to paste

**Which model:** pick it in the picker under the message box.
- **Opus 5.5** for prompts 2 and 3.
- **Sonnet 5.5** for everything else.

**Before pasting:** fill in every `[bracketed]` placeholder. For `[project-name]`, pick one short name, e.g. `recallops`, and use it everywhere.

**0. Connect the repo to Entire** (Person A; skip it if you did this with the mentors at kickoff. Code tab → Local → Open folder… → your **Desktop**. Auto mode, Sonnet 5.5.)
> Set up our team repo for the hackathon. I'm not technical: do every step yourself, and only stop when I need to log in or click something in the browser, then tell me exactly what to click. **In this session, don't create or edit any file inside the repo.** This session only creates, clones and connects it.
> 1. Create a new **public** GitHub repo named [project-name] under my account, using the organizers' starter repo [starter repo URL] as a template (not a fork). Use the GitHub CLI; log me in first if needed.
> 2. Tell me to install the Entire GitHub App for that repo, and give me the exact link. Wait until I say it's done.
> 3. Make sure the Entire CLI is installed, then run `entire login` (I'll finish it in the browser).
> 4. Run `entire repo mirror add` for the repo, then, on my Desktop, `entire repo clone gh/[my GitHub username]/[project-name]`.
> 5. Inside the clone, run `entire enable`, choose Claude Code, then run `entire status` and show me that it's tracking.
> 6. Invite [B's GitHub username] and [C's GitHub username] as collaborators with write access, and give me the invite link.
>
> If a step fails, tell me in one sentence and I'll get a mentor.

**1. The first checkpoint** (Person A. **Must be a NEW session opened on the repo folder** (Desktop/[project-name]), so Entire records it. Auto, Sonnet 5.5.)
> This is a hackathon repo with Entire enabled. Read README.md and the files in data/. Write a tiny script that prints the incident note's title, run it, commit it with a plain-English message and push. Then run `entire checkpoint list`, and give me the new checkpoint's ID plus a 3-line summary of `entire checkpoint explain <id>`. Also give me the link where a teammate can open it on Entire.

Then B or C opens that checkpoint on Entire. That's the required first-15-minutes check. If anything fails, grab a mentor right away.

**1b. Setup that doesn't depend on the idea** (same session, Sonnet 5.5. It runs while you brainstorm.)
> Now set up everything that doesn't depend on our idea. I'm not technical: do every step yourself, and only stop when I need to log in, click something or paste a key, then tell me exactly what to do. This repo is public and Entire publishes our transcripts: **never ask me to paste a key into this chat, and never print one.**
> 1. **Kit:** copy these files from the folder hackathon-kit-v2 on my Desktop into this repo: CLAUDE.md, PLAYBOOK.md, RULES.md, SPEC.md, SPONSORS.md, IDEA-TEMPLATE.md and SETUP-TEAMMATE.md. Keep the repo's own README.md. Commit. Then read CLAUDE.md and RULES.md, and follow CLAUDE.md from now on.
> 2. **Cognee:** set up Python 3.11 and a virtual environment, install Cognee and run `cognee-cli demo`. Create `.env.example` with the variable names Cognee needs (LLM_PROVIDER, LLM_API_KEY, and any others), then create `.env` from it with LLM_PROVIDER set to openai. Make sure `.env`, `.venv` and Cognee's storage folders are gitignored. Then open `.env` in a text editor for me, tell me where to paste the OpenAI key, and wait until I say I've saved it.
> 3. **Success check:** run the Cognee success check from RULES.md. Load the two files in data/, then run the ask step in a separate, fresh process, and show me the answer. It must name details found only in the sample files.
> 4. **Scaffold** the default foundation in CLAUDE.md:
>    - `backend/`: FastAPI wrapping Cognee, with a health endpoint and an ask endpoint that uses `recall` and returns the answer plus the source and dataset it came from.
>    - `web/`: a placeholder page that asks one question through the backend and shows the answer and its source.
>
>    Add one command that starts both. Open the page in the browser and check that it works.
> 5. **Snyk:** run a code and open-source scan and fix anything critical or high. If Snyk says the folder isn't trusted yet, stop and ask me.
> 6. **Notes:** create `notes/lane-a.md`, `notes/lane-b.md` and `notes/lane-c.md`. Each gets empty "Decisions" and "Decision moments" sections, plus one section per other lane. Lanes A and B also get an empty "Milestones" checklist.
>
> Commit after each step that works, fill in the Commands section of CLAUDE.md, push, and tell me in 3 lines what's working.

**1c. Set up your teammates** (same session, right after 1b)
> Now set up my two teammates. My name is [your name].
> - Lane B: [name], GitHub username [username], [Mac / Windows].
> - Lane C: [name], GitHub username [username], [Mac / Windows].
>
> 1. Make sure both are invited as collaborators with write access. If they aren't, invite them with the GitHub CLI.
> 2. Make SETUP-LANE-B.md and SETUP-LANE-C.md from the SETUP-TEAMMATE.md template, following its top comment. Use the builder /goal prompt from PLAYBOOK.md prompt 4 for Lane B, and the quality & demo /loop prompt for Lane C. Our idea isn't decided yet, so for the product line write "see SPEC.md once it's written". Never put a secret value in them.
> 3. Commit and push them, then show me the full text of each guide so I can send them, and tell me which secret values to send each teammate privately (not in any Claude chat).

**2. Idea doc → spec** (all three, a NEW session on the repo folder, Opus 5.5)
> Here's our team's idea doc:
>
> [paste the whole idea doc]
>
> Save it as IDEA.md. Read CLAUDE.md, RULES.md (especially the five must-haves and the judging weights), SPONSORS.md and the SPEC.md template, then turn the idea doc into SPEC.md:
> - Only ask us about what's missing, unclear or contradictory, plus anything under "Open questions". Ask about the user experience only, never about technology. Use multiple-choice questions where you can.
> - Make sure the spec meets all five must-haves, especially:
>   - a fresh-start moment that only memory can explain
>   - memory that's clearly load-bearing, as a before-and-after
>   - the memory behind each answer visible in the UI
>
>   If one is weak, propose a stronger version.
> - Include the 30-second Entire decision-checkpoint moment in the demo, and pick 1–2 cheap bonuses from RULES.md that fit.
> - We have about 3 hours of building with two builder lanes before the 3:15 freeze. Push back if the scope won't fit, and say exactly what you'd cut.
>
> Then write SPEC.md, commit and push it.

**3. Plan** (same session as prompt 2, Opus 5.5. Press Cmd+Shift+M and pick **Plan** first.)
> Read CLAUDE.md, SPEC.md, IDEA.md, RULES.md and SPONSORS.md. The project is already scaffolded (see the Commands section). Write PLAN.md with the sections CLAUDE.md lists:
> - **Foundation:** keep the scaffold's stack unless the idea really needs a change; if so, log why.
> - **Milestones,** in order, sized to finish before the 3:15 freeze:
>   - M1 (within about 45 minutes): our two real sources load as separate Cognee datasets, and the demo question is answered through the UI from a runtime recall, with its source shown.
>   - Early milestone: the fresh-start moment works after a backend restart.
>   - Late milestone: the checkpoint excerpt Lane C writes (`data/checkpoint_<id>.md`) gets loaded as its own dataset.
> - **Lanes:**
>   - A = `web/`
>   - B = `backend/` and `data/`, except `data/checkpoint_*.md`
>   - C = quality & demo: owns `tests/`, `docs/`, `README.md`, `RULES.md`, `SPONSORS.md` and `data/checkpoint_*.md`, and never edits product code.
>
>   Say exactly which files each lane owns.
> - **Contract:** the exact HTTP API between web and backend, so both can build in parallel against mocks.
> - An empty **"Proposed contract changes"** section.
>
> Then put mocks for both sides of the contract in place, check that the app starts, commit and push. Tell me in one line when the plan is ready, so I can tell my teammates.

Review the plan for product sense only, then approve it and switch back to Auto (Cmd+Shift+M).

**4. Start a lane** (each person, a fresh session on their own repo folder, Sonnet 5.5. B's and C's versions are in Step 4 of their guides.)

Builders (Lane A shown; Lane B swaps the letter). **One goal runs through all your lane's milestones:**
> /goal You are Lane A. Following CLAUDE.md, build all of Lane A's milestones in PLAN.md, in order. Check the time with `date`: the feature freeze is at 3:45 PM, so if a milestone won't fit, tell us in one line and propose a cut.
>
> After each milestone:
> 1. Sync: pull, merge, resolve conflicts keeping every lane's work, build, push.
> 2. Read the other lanes' notes and any proposed contract changes in PLAN.md, and act on anything addressed to you, Lane C's demo blockers first.
> 3. Tick the milestone off in your notes with its evidence, and log any real decision under "Decision moments" with its commit hash.
> 4. Tell me in 2 lines what you finished and what's next.
>
> A milestone counts as done only when:
> - every SPEC.md acceptance criterion it covers has been checked in the browser with a screenshot shown, and anything memory-related has been proven after a backend restart
> - a Snyk scan of your lane shows no critical or high findings
> - the work is merged with the latest main and pushed
>
> The goal is met when every Lane A milestone is ticked off with that evidence and you've shown me the final checklist.

If the goal stops early, paste the same prompt again (in a new session in the repo folder if things seem off). The checklist in your notes tells Claude where it left off.

Lane C (quality & demo). **A loop runs a quality pass every 30 minutes by itself:**
> /loop 30m You are Lane C, quality & demo. Following CLAUDE.md, do one full quality pass on the latest main:
> 1. Sync.
> 2. Run the app and click through SPEC.md's whole demo script and every acceptance criterion, with screenshots.
> 3. Guard the five must-haves:
>    - **Fresh start:** restart the backend, start a new conversation, and check the demo answer still comes from memory.
>    - **Load-bearing:** with an empty or fresh dataset, the agent can't answer.
>    - **No hard-coded answers.**
>    - **Two sources** loaded as separate datasets.
> 4. Re-check every bug the builders marked as fixed.
> 5. Run a Snyk code and open-source scan of the whole repo.
> 6. Read `entire checkpoint explain --full` for checkpoints since your last pass. Flag anything secret or private to me immediately, and update your shortlist of decision-checkpoint candidates.
> 7. File every problem under the owning lane's section in notes/lane-c.md, demo blockers first. Update the README draft and push.
>
> Then tell me in 5 lines what's broken, who owns it, whether all five must-haves pass, and our estimated Snyk score.

Need a pass right now? Type `Run a quality pass now, the same way the loop does.` If `/loop` doesn't work, paste the pass (without `/loop 30m`) by hand every 30 minutes.

**4c. Pick our decision checkpoint** (Person C, about 2:00 PM)
> Look at the "Decision moments" in all three notes files and your shortlist, and pick the best one for the demo: a real decision where we tried something, learned something and changed course. Find its checkpoint ID with `entire search` or `entire checkpoint list`, and read `entire checkpoint explain <id>`. Make sure it has nothing private in it. Then:
> 1. Write `data/checkpoint_<id>.md`, with the ID on the first line and then the short excerpt that explains the decision.
> 2. Write a 30-second "what we tried / what we learned / what changed" script into `docs/demo-script.md`.
> 3. Ask Lane B, in your notes, to load the excerpt into Cognee as its own dataset, so the app can answer "Why did we [the decision]?"
>
> Commit and push. Tell me the checkpoint ID and the question the app should be able to answer.

Then tell Person B to paste prompt 5 (sync) so Lane B picks it up right away.

**Prompts 5–6 are extras, not steps.** The goals and Lane C's loop handle syncing, contract changes and bug fixes on their own.

**5. Sync** (anyone, when something is urgent)
> Sync with main now: pull, merge, resolve conflicts keeping every lane's work, build, push. Read the other lanes' notes, any proposed contract changes, the RULES.md summary and the Kickoff answers in SPONSORS.md, and act on anything addressed to you. Then tell me in 2 lines what changed from the other lanes.

**5b. Accept a contract change now** (Lane A or B, only if urgent)
> Sync, then review the proposed contract change in PLAN.md. If it's safe, accept it: move it into the Contract section, update your side, push, and note it in your lane's notes. If it would break something on our side, write why in your notes and suggest an alternative.

**5c. Record what we learned at kickoff** (Person C)
> Add these answers from the organizers and partners to the "Kickoff answers" section of SPONSORS.md, then commit and push: [paste what you learned]. If any answer changes what we should build, tell me in 2 lines.

**5d. Rules update** (Person C, only if the organizers change the rules)
> Here are updated hackathon rules: [paste the text, give the link, or attach the file]. Update RULES.md (full text and the "What this means for us" summary). Commit and push. Then tell me in 3 lines anything that changes our plan.

**6. A bug you noticed** (builders)
> While testing we saw: [what happened vs. what we expected]. Fix the ones in your lane. Put any that belong to another lane in your notes, under that lane's section.

**7. Feature freeze** (Lanes A and B at 3:45. First type `/goal clear`, then paste:)
> Feature freeze: only fix bugs on the demo path, starting with the ones Lane C filed for you. Click through the full demo script, including the fresh-start moment after a restart, and fix anything in your lane that breaks. Make sure no mock or hard-coded answer is left on the demo path. Then add a friendly fallback in case Cognee or the AI call is slow or fails. Commit and push.

**8. Final pass + README** (Person C, after the freeze. First type `Cancel the quality pass loop.`, then paste:)
> Final pass for judging:
> 1. **Five must-haves:** check all five against RULES.md, each proven in a fresh process. Anything failing is a demo blocker for its lane.
> 2. **Snyk:** run a full code and open-source scan, and file every critical and high finding to its lane.
> 3. **Public safety:**
>    - Check the code, the git history and the transcripts of today's pushed checkpoints (`entire checkpoint explain <id> --full`) for secrets or private info.
>    - Confirm `data/` holds sample data only.
>    - Tell me about anything you find before doing anything else.
> 4. **README:**
>    - What it does and who it's for, and the track.
>    - How to run it locally.
>    - A simple architecture overview.
>    - Our Cognee datasets and how the agent uses memory at runtime.
>    - "How we built it with Entire", with our decision checkpoint ID.
>    - "Built with" (Cognee, Entire, Snyk).
>    - A "Security" section.
>
> Push, and tell me which lanes need to fix something.

If it names a lane, tell that person to paste prompt 5.

**9. Demo script** (Person C)
> Read SPEC.md, IDEA.md, RULES.md and the README, then finish docs/demo-script.md: a 2–3 minute table demo, step by step, saying who says what and what's on screen at each moment. Include:
> - A 20-second opening: the problem and who has it.
> - The before-and-after: no memory vs. memory.
> - The fresh-start moment: restart on screen.
> - Pointing at the memory behind an answer.
> - Our 30-second Entire decision story, opening the checkpoint live, plus the app answering a question about its own development if we built that.
> - A 15-second close.
>
> Name Cognee and Entire at the moments they do something. Add a backup for each step that could fail live (pre-loaded memory, the backup video). Push it.

**10. Project summary for the submission** (Person C, by 4:10)
> Write docs/project-summary.md for the submission form:
> - the problem we solve and for whom, plus the time saved
> - the track
> - our data sources and their Cognee datasets
> - how the agent uses memory at runtime
> - how we used Entire
> - which bonus criteria we did
> - our checkpoint highlight ID
>
> Check that the repo is public, mirrored on Entire, and that our checkpoints are pushed (compare `entire checkpoint list` with what's on Entire). Push, then show me the summary text so I can paste it into the form. Don't fill in or submit the form; I'll do that.

**When Claude is going in circles** (anyone)
> Stop. In 3 lines, what's failing? List 3 different approaches, pick the simplest and try it.
