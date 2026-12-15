# Setting up Lane C, for Walter

We're building: see SPEC.md once it's written.
Three Claudes work on it, one per laptop. Yours is **Lane C: quality & demo (checks everything the builders ship, owns the Entire decision story, runs the security scans, and prepares the README, demo and submission)**.
The build uses Cognee (the agent's memory), Entire (links our Claude sessions to our commits) and Snyk (security checks). Claude sets them up for you.
You don't need to know how to code. You'll click a few things, paste a few prompts, and Claude does the rest.

**Time:** about 15 minutes.

## Two rules for today
- **The repo is public, and Entire publishes our Claude chats.** Never paste a key, password or anything private into a Claude chat. You'll paste the key into a file that Claude opens for you.
- Don't run git or edit files yourself. Claude handles that.

## Before you start, have these ready
- Your laptop (Mac), plugged in, on Wi-Fi, with the Claude desktop app signed in to a paid plan.
- Your GitHub login. The account invited to this project is **huadehub**.
- Your Snyk login, with Snyk Code turned on (Monday's setup).
- The key Kasra is sending you privately: the OpenAI API key, which goes in `LLM_API_KEY`. Keep it out of group chats, screenshots and Claude chats.

---

## Step 1: Check your GitHub access
1. You've already been added to the project. While signed in to GitHub as **huadehub**, open https://github.com/KaskasR/Cubby.
2. **Check:** it opens and shows files. If GitHub shows an invitation banner instead, click **Accept invitation** (or go to https://github.com/KaskasR/Cubby/invitations).

## Step 2: Open Claude Code on your Desktop
1. In the Claude app, click the **Code** tab.
2. Under the message box, choose the top option under **Local**. Then click the folder control, choose **Open folder…**, and pick your **Desktop**.
3. Press **Cmd+Shift+M** and pick **Auto**.
4. Click the model name and pick **Sonnet 5.5**.

## Step 3: Paste the setup prompt
Copy everything in the box below, paste it into the message box, and press Enter.

```
You're setting up my laptop so I can work as Lane C on a team hackathon project. I'm not technical. Do every technical step yourself, and stop only when I need to click something, log in, or paste something, then tell me exactly what to do, in plain English. The project repo is public and Entire publishes Claude transcripts, so never ask me to paste a key into this chat and never print one.

1. Make sure git, Node.js (LTS), the GitHub CLI and Python 3.11 are installed (use uv for Python if it's missing or too old). Install anything that's missing.
2. Log me in to GitHub with the GitHub CLI as huadehub (I'll finish in my browser), and make sure git uses that login.
3. Make sure the Entire CLI is installed (entire.com) and run `entire login` (I'll finish in my browser).
4. On my Desktop, run `entire repo clone gh/kaskasr/cubby`. That creates the folder cubby. Inside it, run `entire enable`, choose Claude Code, and confirm with `entire status`.
5. In that folder, install the project's dependencies and set up the Python environment, following the Commands section of CLAUDE.md.
6. Create .env from .env.example. Open .env in a text editor for me and tell me where to paste LLM_API_KEY (my OpenAI key), then wait until I say I've saved it. Check the key works without printing it.
7. Make sure the Snyk MCP server (Snyk Studio) is connected to Claude Code and I'm logged in to Snyk. If it isn't, set it up; I'll log in when you tell me to.
8. Start the app locally the way CLAUDE.md's Commands say, run the Cognee success check, and open the app in the browser to check it works.
9. Read CLAUDE.md, the RULES.md summary, and SPEC.md and PLAN.md if they exist yet. If the plan isn't written yet, just tell me setup is done. If it is, tell me in 3 short lines: what we're building, what Lane C owns, and what Lane C does first.

Don't change any project file except .env. If a step fails, explain in one sentence what went wrong, fix it, and keep going.
```

**Check:** you're done when Claude shows the app running and gives you the 3-line summary.

**Then record what you learned at kickoff.** In the same session, paste this, with your notes from the organizers and partners in place of the brackets:

```
Add these answers from the organizers and partners to the "Kickoff answers" section of SPONSORS.md, then commit and push: [paste what you learned]. If any answer changes what we should build, tell me in 2 lines.
```

## Step 4: Start working (wait until Kasra says the plan is ready)
1. Start a **new** session on the **project folder** this time: Code tab → **Local** → **Open folder…** → **Desktop/cubby** (not the Desktop itself). Mode **Auto**, model **Sonnet 5.5**. It has to be a new session in that folder, or Entire won't record it.
2. Paste this and press Enter:

```
/loop 30m You are Lane C, quality & demo. Following CLAUDE.md, do one full quality pass on the latest main:
1. Sync.
2. Run the app and click through SPEC.md's whole demo script and every acceptance criterion, with screenshots.
3. Guard the five must-haves:
   - Fresh start: restart the backend, start a new conversation, and check the demo answer still comes from memory.
   - Load-bearing: with an empty or fresh dataset, the agent can't answer.
   - No hard-coded answers.
   - Two sources loaded as separate datasets.
4. Re-check every bug the builders marked as fixed.
5. Run a Snyk code and open-source scan of the whole repo.
6. Read `entire checkpoint explain --full` for checkpoints since your last pass. Flag anything secret or private to me immediately, and update your shortlist of decision-checkpoint candidates.
7. File every problem under the owning lane's section in notes/lane-c.md, demo blockers first. Update the README draft and push.

Then tell me in 5 lines what's broken, who owns it, whether all five must-haves pass, and our estimated Snyk score.
```

3. Claude now works on its own. It runs a quality pass every ~30 minutes. You don't have to watch every step. If `/loop` doesn't work, paste the same text (without `/loop 30m`) by hand every 30 minutes.

---

## Your cheat sheet for the rest of the day

| When... | Paste this |
|---|---|
| A builder just finished a milestone, or you want a pass right now | `Run a quality pass now, the same way the loop does.` |
| Feature freeze time (3:45 PM) | Type `Cancel the quality pass loop.`, then use PLAYBOOK.md prompts 8, 9 and 10. |
| A teammate says it's urgent that you get their latest work | `Sync with main now: pull, merge, resolve conflicts keeping every lane's work, build, push. Read the other lanes' notes, any proposed contract changes, the RULES.md summary and the Kickoff answers in SPONSORS.md, and act on anything addressed to you. Then tell me in 2 lines what changed from the other lanes.` |
| You spot a bug yourself | `While testing we saw: [what happened vs. what we expected]. Reproduce it, then file it under the owning lane's section in your notes with a screenshot, and push.` |
| The organizers update the rules | `Here are updated hackathon rules: [paste the text, give the link, or attach the file]. Update RULES.md (full text and the "What this means for us" summary). Commit and push. Then tell me in 3 lines anything that changes our plan.` Then tell the builders to sync. |
| You learn something from the organizers or partners | `Add these answers to the "Kickoff answers" section of SPONSORS.md, then commit and push: [what you learned]. If any answer changes what we should build, tell me in 2 lines.` |
| Claude seems stuck or is going in circles | `Stop. In 3 lines, what's failing? List 3 different approaches, pick the simplest and try it.` |

## If something goes wrong
- **"Repository not found" or "permission denied":** check Step 1, or check the GitHub account. Tell Claude: `Check which GitHub account you're logged in as. It needs to be huadehub.`
- **Claude keeps asking for permission:** the mode isn't **Auto**.
- **"You've hit your usage limit":** turn on usage credits at claude.ai → **Settings** → **Usage**, and tell Kasra.
- **Entire isn't recording:** make sure the session is opened on the project folder, not the Desktop. Tell Claude `Run entire status and fix what's wrong.`, then start a new session.
- **Snyk tools missing:** tell Claude `Reconnect the Snyk MCP server and log me in to Snyk, then tell me whether I need to start a new session.`
- **Anything else:** tell Claude `Explain in one sentence what went wrong, then fix it.` If it's still broken, get Kasra or a mentor.
