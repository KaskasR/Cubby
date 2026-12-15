<!--
TEMPLATE. Lane A's Claude turns this into SETUP-LANE-B.md and SETUP-LANE-C.md (PLAYBOOK prompt 1c). For each copy:
- Replace every {{...}} with real values for that teammate and lane.
- {{LANE_START_PROMPT}} = that lane's prompt from PLAYBOOK.md prompt 4 (the builder /goal for Lane B, the quality & demo /loop for Lane C).
- In the cheat sheet, keep only the rows marked for this lane (or "all"), and delete the lane markers.
- Add any extra setup that lane's work needs.
- Keep this template file as it is, and delete this comment from each copy.
- Never put an API key or any other secret value in these files. The repo is public.
-->

# Setting up Lane {{LANE}}, for {{TEAMMATE_NAME}}

We're building: {{ONE_LINE_PRODUCT}}.
Three Claudes work on it, one per laptop. Yours is **Lane {{LANE}}: {{LANE_ROLE}}**.
The build uses Cognee (the agent's memory), Entire (links our Claude sessions to our commits) and Snyk (security checks). Claude sets them up for you.
You don't need to know how to code. You'll click a few things, paste a few prompts, and Claude does the rest.

**Time:** about 15 minutes.

## Two rules for today
- **The repo is public, and Entire publishes our Claude chats.** Never paste a key, password or anything private into a Claude chat. You'll paste the key into a file that Claude opens for you.
- Don't run git or edit files yourself. Claude handles that.

## Before you start, have these ready
- Your laptop ({{TEAMMATE_OS}}), plugged in, on Wi-Fi, with the Claude desktop app signed in to a paid plan.
- Your GitHub login. The account invited to this project is **{{TEAMMATE_GITHUB}}**.
- Your Snyk login, with Snyk Code turned on (Monday's setup).
- The key {{LANE_A_NAME}} is sending you privately: {{ENV_VAR_NAMES}}. Keep it out of group chats, screenshots and Claude chats.

---

## Step 1: Accept the GitHub invite
1. Go to {{INVITE_URL}} while signed in to GitHub as **{{TEAMMATE_GITHUB}}**, and click **Accept invitation**.
2. **Check:** {{REPO_URL}} opens and shows files.

## Step 2: Open Claude Code on your Desktop
1. In the Claude app, click the **Code** tab.
2. Under the message box, choose the top option under **Local**. Then click the folder control, choose **Open folder…**, and pick your **Desktop**.
3. Press **Cmd+Shift+M** (Mac) or **Ctrl+Shift+M** (Windows) and pick **Auto**.
4. Click the model name and pick **Sonnet 5.5**.

## Step 3: Paste the setup prompt
Copy everything in the box below, paste it into the message box, and press Enter.

```
You're setting up my laptop so I can work as Lane {{LANE}} on a team hackathon project. I'm not technical. Do every technical step yourself, and stop only when I need to click something, log in, or paste something, then tell me exactly what to do, in plain English. The project repo is public and Entire publishes Claude transcripts, so never ask me to paste a key into this chat and never print one.

1. Make sure git, Node.js (LTS), the GitHub CLI and Python 3.11 are installed (use uv for Python if it's missing or too old). Install anything that's missing.
2. Log me in to GitHub with the GitHub CLI as {{TEAMMATE_GITHUB}} (I'll finish in my browser), and make sure git uses that login.
3. Make sure the Entire CLI is installed (entire.com) and run `entire login` (I'll finish in my browser).
4. On my Desktop, run `entire repo clone {{ENTIRE_CLONE}}`. That creates the folder {{FOLDER_NAME}}. Inside it, run `entire enable`, choose Claude Code, and confirm with `entire status`.
5. In that folder, install the project's dependencies and set up the Python environment, following the Commands section of CLAUDE.md.
6. Create .env from .env.example. Open .env in a text editor for me and tell me where to paste {{ENV_VAR_NAMES}}, then wait until I say I've saved it. Check the key works without printing it.
7. Make sure the Snyk MCP server (Snyk Studio) is connected to Claude Code and I'm logged in to Snyk. If it isn't, set it up; I'll log in when you tell me to.
8. Start the app locally the way CLAUDE.md's Commands say, run the Cognee success check, and open the app in the browser to check it works.
9. Read CLAUDE.md, the RULES.md summary, and SPEC.md and PLAN.md if they exist yet. If the plan isn't written yet, just tell me setup is done. If it is, tell me in 3 short lines: what we're building, what Lane {{LANE}} owns, and what Lane {{LANE}} does first.

Don't change any project file except .env. If a step fails, explain in one sentence what went wrong, fix it, and keep going.
```

**Check:** you're done when Claude shows the app running and gives you the 3-line summary.
{{EXTRA_SETUP}}

## Step 4: Start working (wait until {{LANE_A_NAME}} says the plan is ready)
1. Start a **new** session on the **project folder** this time: Code tab → **Local** → **Open folder…** → **Desktop/{{FOLDER_NAME}}** (not the Desktop itself). Mode **Auto**, model **Sonnet 5.5**. It has to be a new session in that folder, or Entire won't record it.
2. Paste this and press Enter:

```
{{LANE_START_PROMPT}}
```

3. Claude now works on its own. Lane B: it builds all of your lane's milestones and gives you a 2-line update after each. Lane C: it runs a quality pass every ~30 minutes. You don't have to watch every step.

---

## Your cheat sheet for the rest of the day

| When... | Paste this |
|---|---|
| [Lane B] The goal stopped before all milestones were done | The prompt from Step 4 again. The checklist in your notes tells Claude where it left off. If things seem off, use a new session in the project folder. |
| [Lane B] Feature freeze (3:15 PM) | First type `/goal clear`, then paste: `Feature freeze: only fix bugs on the demo path, starting with the ones Lane C filed for you. Click through the full demo script, including the fresh-start moment after a restart, and fix anything in your lane that breaks. Make sure no mock or hard-coded answer is left on the demo path. Then add a friendly fallback in case Cognee or the AI call is slow or fails. Commit and push.` |
| [Lane C] A builder just finished a milestone, or you want a pass right now | `Run a quality pass now, the same way the loop does.` |
| [Lane C] Feature freeze time | Type `Cancel the quality pass loop.`, then use PLAYBOOK.md prompts 8, 9 and 10. |
| [all] A teammate says it's urgent that you get their latest work | `Sync with main now: pull, merge, resolve conflicts keeping every lane's work, build, push. Read the other lanes' notes, any proposed contract changes, the RULES.md summary and the Kickoff answers in SPONSORS.md, and act on anything addressed to you. Then tell me in 2 lines what changed from the other lanes.` |
| [Lane B] {{LANE_A_NAME}} says a contract change is urgent | `Sync, then review the proposed contract change in PLAN.md. If it's safe, accept it: move it into the Contract section, update your side, push, and note it in your lane's notes. If it would break something on our side, write why in your notes and suggest an alternative.` |
| [Lane B] You spot a bug while testing | `While testing we saw: [what happened vs. what we expected]. Fix the ones in your lane. Put any that belong to another lane in your notes, under that lane's section.` |
| [Lane C] You spot a bug yourself | `While testing we saw: [what happened vs. what we expected]. Reproduce it, then file it under the owning lane's section in your notes with a screenshot, and push.` |
| [Lane C] The organizers update the rules | `Here are updated hackathon rules: [paste the text, give the link, or attach the file]. Update RULES.md (full text and the "What this means for us" summary). Commit and push. Then tell me in 3 lines anything that changes our plan.` Then tell the builders to sync. |
| [Lane C] You learn something from the organizers or partners | `Add these answers to the "Kickoff answers" section of SPONSORS.md, then commit and push: [what you learned]. If any answer changes what we should build, tell me in 2 lines.` |
| [all] Claude seems stuck or is going in circles | `Stop. In 3 lines, what's failing? List 3 different approaches, pick the simplest and try it.` |

## If something goes wrong
- **"Repository not found" or "permission denied":** accept the invite (Step 1), or check the GitHub account. Tell Claude: `Check which GitHub account you're logged in as. It needs to be {{TEAMMATE_GITHUB}}.`
- **Claude keeps asking for permission:** the mode isn't **Auto**.
- **"You've hit your usage limit":** turn on usage credits at claude.ai → **Settings** → **Usage**, and tell {{LANE_A_NAME}}.
- **Entire isn't recording:** make sure the session is opened on the project folder, not the Desktop. Tell Claude `Run entire status and fix what's wrong.`, then start a new session.
- **Snyk tools missing:** tell Claude `Reconnect the Snyk MCP server and log me in to Snyk, then tell me whether I need to start a new session.`
- **Anything else:** tell Claude `Explain in one sentence what went wrong, then fix it.` If it's still broken, get {{LANE_A_NAME}} or a mentor.
