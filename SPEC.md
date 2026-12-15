# SPEC: [product name]

> This file covers the product only. Nothing here says how it's built; Claude decides that.
> Claude fills it in from our team idea doc (IDEA.md) and asks us only about the gaps (see PLAYBOOK.md, prompt 2).

## Track
[One of the seven tracks in RULES.md, and why we fit it.]

## One-liner
[Who it's for] can [do what] by [how it works for them], instead of [the painful way they do it today].

## The user
Who exactly the user is, the situation they're in when they open this, and the time it saves them (real-world impact is 20% of the score).

## Memory design (Cognee is 25% of the score, and the five must-haves live here)
- **Source 1 (dataset name):** what it is. Sample data only.
- **Source 2 (dataset name):** what it is.
- **Source 3, optional:** our decision checkpoint excerpt, so the app can explain how it was built.
- **What the agent learns while it's used:** e.g. a user preference, a correction or an outcome, stored in memory.
- **Fresh-start moment:** after a restart or new conversation, the user asks or does ___, and the agent answers or acts with ___, which it could only know from memory.
- **Why memory is load-bearing:** without Cognee, ___ fails.
- **Visible memory:** how the user sees where an answer came from (sources, dataset, graph).
- **Memory that learns, optional:** what feedback the user gives and how the next answer changes.

## The demo (2–3 minutes; everything else hangs off this)
1. The user lands on ___ and sees ___
2. They type or click ___
3. The agent ___ (what the user sees while it works, including the memory it's using)
4. **Fresh start:** we restart or open a new conversation, and ___
5. **Entire moment (30 seconds):** we open our decision checkpoint and show what we tried, what we learned and what changed. Stretch: we ask the app itself about it.
6. They end up with ___

The "wow" moment is: ___

## Screens
For each screen: what's on it, what you can do there and how it should feel.

## What the agent does (from the user's view)
- What it takes in:
- What it recalls:
- What it does on its own (answers, and actions on our app's own sample data):
- What it shows while it works:
- Where the human stays in control (approves, edits, corrects):
- What it will never do on its own:

## Look and feel
The vibe in 3 words, 1–2 products it should feel like, and colors if we care.

## Acceptance criteria (the definition of done)
Each line must be something Claude can check in the browser or in a fresh process:
- [ ] Both sources load into Cognee as separate datasets.
- [ ] The demo answer comes from a runtime Cognee recall, and the UI shows which source it came from.
- [ ] After restarting the backend and starting a new conversation, the fresh-start moment still works.
- [ ] With an empty memory, the agent can't give the demo answer (proves memory is load-bearing).
- [ ] A first-time user can finish the demo flow without instructions in under 2 minutes.
- [ ] While the agent works, the user always sees something happening (never a frozen screen).
- [ ] If Cognee or the AI call fails or is slow, the user sees a friendly message and can retry.
- [ ] ...

## Must-have vs nice-to-have
- Must-have (the five rules plus our core flow):
- Nice-to-have, only after every must-have passes (pick from the bonus list in RULES.md):

## Out of scope
What we are deliberately not building.

## Claude decides
Anything not covered above (tech, data shapes, structure, libraries) is Claude's call.
