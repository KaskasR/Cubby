# Setting up Lane B, for Andrew

We're building: see SPEC.md once it's written.
Three Claudes work on it, one per laptop. Yours is **Lane B: the agent's brain and memory (the Python backend and Cognee, in `backend/` and `data/`)**.
The build uses Cognee (the agent's memory), Entire (links our Claude sessions to our commits) and Snyk (security checks). Claude sets them up for you.
You don't need to know how to code. You'll click a few things, paste a few prompts, and Claude does the rest.

**Time:** about 15 minutes.

## Two rules for today
- **The repo is public, and Entire publishes our Claude chats.** Never paste a key, password or anything private into a Claude chat. You'll paste the key into a file that Claude opens for you.
- Don't run git or edit files yourself. Claude handles that.

## Before you start, have these ready
- Your laptop (Mac), plugged in, on Wi-Fi, with the Claude desktop app signed in to a paid plan.
- Your GitHub login. The account invited to this project is **andrewwang1003**.
- Your Snyk login, with Snyk Code turned on (Monday's setup).
- The key Kasra is sending you privately: the OpenAI API key, which goes in `LLM_API_KEY`. Keep it out of group chats, screenshots and Claude chats.

---

## Step 1: Check your GitHub access
1. You've already been added to the project. While signed in to GitHub as **andrewwang1003**, open https://github.com/KaskasR/Cubby.
2. **Check:** it opens and shows files. If GitHub shows an invitation banner instead, click **Accept invitation** (or go to https://github.com/KaskasR/Cubby/invitations).

## Step 2: Open Claude Code on your Desktop
1. In the Claude app, click the **Code** tab.
2. Under the message box, choose the top option under **Local**. Then click the folder control, choose **Open folder…**, and pick your **Desktop**.
3. Press **Cmd+Shift+M** and pick **Auto**.
4. Click the model name and pick **Sonnet 5.5**.

## Step 3: Paste the setup prompt
Copy everything in the box below, paste it into the message box, and press Enter.

```
You're setting up my laptop so I can work as Lane B on a team hackathon project. I'm not technical. Do every technical step yourself, and stop only when I need to click something, log in, or paste something, then tell me exactly what to do, in plain English. The project repo is public and Entire publishes Claude transcripts, so never ask me to paste a key into this chat and never print one.

1. Make sure git, Node.js (LTS), the GitHub CLI and Python 3.11 are installed (use uv for Python if it's missing or too old). Install anything that's missing.
2. Log me in to GitHub with the GitHub CLI as andrewwang1003 (I'll finish in my browser), and make sure git uses that login.
3. Make sure the Entire CLI is installed (entire.com) and run `entire login` (I'll finish in my browser).
4. On my Desktop, run `entire repo clone gh/kaskasr/cubby`. That creates the folder cubby. Inside it, run `entire enable`, choose Claude Code, and confirm with `entire status`.
5. In that folder, install the project's dependencies and set up the Python environment, following the Commands section of CLAUDE.md.
6. Create .env from .env.example. Open .env in a text editor for me and tell me where to paste LLM_API_KEY (my OpenAI key), then wait until I say I've saved it. Check the key works without printing it.
7. Make sure the Snyk MCP server (Snyk Studio) is connected to Claude Code and I'm logged in to Snyk. If it isn't, set it up; I'll log in when you tell me to.
8. Start the app locally the way CLAUDE.md's Commands say, run the Cognee success check, and open the app in the browser to check it works.
9. Read CLAUDE.md, the RULES.md summary, and SPEC.md and PLAN.md if they exist yet. If the plan isn't written yet, just tell me setup is done. If it is, tell me in 3 short lines: what we're building, what Lane B owns, and what Lane B does first.

Don't change any project file except .env. If a step fails, explain in one sentence what went wrong, fix it, and keep going.
```

**Check:** you're done when Claude shows the app running and gives you the 3-line summary.

## Step 4: Start working (wait until Kasra says the plan is ready)
1. Start a **new** session on the **project folder** this time: Code tab → **Local** → **Open folder…** → **Desktop/cubby** (not the Desktop itself). Mode **Auto**, model **Sonnet 5.5**. It has to be a new session in that folder, or Entire won't record it.
2. Paste this and press Enter:

```
/goal You are Lane B. Following CLAUDE.md, build all of Lane B's milestones in PLAN.md, in order. Check the time with `date`: the feature freeze is at 3:45 PM, so if a milestone won't fit, tell us in one line and propose a cut.

After each milestone:
1. Sync: pull, merge, resolve conflicts keeping every lane's work, build, push.
2. Read the other lanes' notes and any proposed contract changes in PLAN.md, and act on anything addressed to you, Lane C's demo blockers first.
3. Tick the milestone off in your notes with its evidence, and log any real decision under "Decision moments" with its commit hash.
4. Tell me in 2 lines what you finished and what's next.

A milestone counts as done only when:
- every SPEC.md acceptance criterion it covers has been checked in the browser with a screenshot shown, and anything memory-related has been proven after a backend restart
- a Snyk scan of your lane shows no critical or high findings
- the work is merged with the latest main and pushed

The goal is met when every Lane B milestone is ticked off with that evidence and you've shown me the final checklist.
```

3. Claude now works on its own. It builds all of your lane's milestones and gives you a 2-line update after each. You don't have to watch every step.

---

## Your cheat sheet for the rest of the day

| When... | Paste this |
|---|---|
| The goal stopped before all milestones were done | The prompt from Step 4 again. The checklist in your notes tells Claude where it left off. If things seem off, use a new session in the project folder. |
| Feature freeze (3:45 PM) | First type `/goal clear`, then paste: `Feature freeze: only fix bugs on the demo path, starting with the ones Lane C filed for you. Click through the full demo script, including the fresh-start moment after a restart, and fix anything in your lane that breaks. Make sure no mock or hard-coded answer is left on the demo path. Then add a friendly fallback in case Cognee or the AI call is slow or fails. Commit and push.` |
| A teammate says it's urgent that you get their latest work | `Sync with main now: pull, merge, resolve conflicts keeping every lane's work, build, push. Read the other lanes' notes, any proposed contract changes, the RULES.md summary and the Kickoff answers in SPONSORS.md, and act on anything addressed to you. Then tell me in 2 lines what changed from the other lanes.` |
| Kasra says a contract change is urgent | `Sync, then review the proposed contract change in PLAN.md. If it's safe, accept it: move it into the Contract section, update your side, push, and note it in your lane's notes. If it would break something on our side, write why in your notes and suggest an alternative.` |
| You spot a bug while testing | `While testing we saw: [what happened vs. what we expected]. Fix the ones in your lane. Put any that belong to another lane in your notes, under that lane's section.` |
| Claude seems stuck or is going in circles | `Stop. In 3 lines, what's failing? List 3 different approaches, pick the simplest and try it.` |

## If something goes wrong
- **"Repository not found" or "permission denied":** check Step 1, or check the GitHub account. Tell Claude: `Check which GitHub account you're logged in as. It needs to be andrewwang1003.`
- **Claude keeps asking for permission:** the mode isn't **Auto**.
- **"You've hit your usage limit":** turn on usage credits at claude.ai → **Settings** → **Usage**, and tell Kasra.
- **Entire isn't recording:** make sure the session is opened on the project folder, not the Desktop. Tell Claude `Run entire status and fix what's wrong.`, then start a new session.
- **Snyk tools missing:** tell Claude `Reconnect the Snyk MCP server and log me in to Snyk, then tell me whether I need to start a new session.`
- **Anything else:** tell Claude `Explain in one sentence what went wrong, then fix it.` If it's still broken, get Kasra or a mentor.
