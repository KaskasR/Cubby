# SPEC: Cubby

> This file covers the product only. Nothing here says how it's built; Claude decides that.
> Built from IDEA.md (the team idea doc) and the team's answers on Dec 15. If the two disagree, this file wins. RULES.md wins over both.
> Everything in this product is sample data. No real students, teachers or schools.

## Track
**Track 7, Open Innovation.** The track names education as an example. Our agent fails without memory: a new teacher's assistant that forgets last year is no better than starting from zero.

## One-liner
Elementary school teachers can walk into a new school year already knowing what each student needs, by using a tool that remembers every past test and teacher note, instead of starting from zero every September.

**Pitch line:** "Every year, students get a new teacher who has to start from zero. We make sure they don't."

## The user
- **User:** Mr. Chen, a new 4th grade teacher. It's September and he has never met these kids.
- **Buyer:** the school. The memory belongs to the school, so it stays when teachers change.
- **Situation:** last year's teacher, Ms. Rivera, learned what each kid struggles with and what helps them. Almost none of that reaches Mr. Chen.
- **Time saved:** finding who needs help before a unit means reading years of tests and notes. We measure it ourselves on the day: someone who hasn't seen the answer key finds the Unit 3 students by hand from the raw files, timed, vs. the app. **___ minutes by hand vs. ___ seconds in the app** (real numbers only; Lane C measures).

## Memory design
Cubby's memory is a set of separate datasets, one per source, so every claim can say where it came from. All of it is sample data.

- **Source 1, `student_tests`:** about 3 past math tests for one small class (about 6 students), graded by student and skill, going back a few years. Loaded before the demo.
- **Source 2, `teacher_notes`:** one- or two-line notes from earlier teachers, each with a teacher name and date. Loaded before the demo. New notes typed in the app are added here.
- **Source 3, `syllabus`:** Mr. Chen's 4th grade math units, uploaded live in the demo. It never mentions earlier skills or who might struggle.
- **Source 4, `teaching_results`:** written by the app as it's used: which suggestion the teacher approved for each student, and whether that student improved after the next exam.
- **Source 5, `build_history` (bonus):** our Entire decision-checkpoint excerpt, with its ID, so the app can answer how it was built.
- **The skill map (our ontology):** which math skills build on which. It is the only place that connects fractions to multiplication.

**What the agent learns while it's used:** new teacher notes, which suggestion the teacher approved for each student, and whether that student's score improved on the next exam. A result that didn't work changes what the agent suggests next.

**Fresh-start moment:** Ms. Rivera types a one-line note about Leo (ideally a detail a judge makes up). We stop the app where the judges can see it, start it again, and switch to Mr. Chen. After the Unit 3 exam shows Leo didn't improve, Cubby drafts a new plan for Leo that uses that note, which was typed before the restart. Nothing on screen after the restart contained it; only memory can explain it.

**Why memory is load-bearing (the before and after):**
- **Memory off:** Mr. Chen uploads the syllabus and gets only generic advice ("Fractions can be hard. Consider reviewing multiplication."). It can't name a single student. With memory off, the app makes no memory lookups at all, and says so on screen.
- **Memory on:** the same upload names who will probably struggle with Unit 3, why (the earlier skill behind it), and what has helped each of them before, with sources.
- **Empty memory:** a fresh, empty memory can't name any student either. If Cubby worked the same without memory, it wouldn't be our product.

**Visible memory:** every claim shows its source: which test (and date) or which teacher's note (teacher and date). Where it's quick to add, the agent that produced it (Planner, Coach or Checker) is labeled too.

**Memory that learns:** the Unit 3 exam result is saved as feedback on each approved suggestion. Maya's gap closed, so her suggestion is saved as something that worked. Leo's didn't, so that's saved too, and his next suggestion changes because of it.

**Our stronger version of the must-haves:**
- **The live note is the proof.** Because a judge makes up the detail about Leo, his new plan can't have been prepared in advance. Changing the note changes Leo's new suggestion.
- **The memory switch is honest.** "Memory off" shows "0 memory lookups", and "Memory on" shows how many memories each answer used, so judges can see the switch is real and not staged.

## The demo (3 minutes; everything else hangs off this)
**Roles:** Presenter: ___ · Driver: ___ (the team decides; this doesn't affect the build). Full lines to say are in IDEA.md Part 4.

1. **The problem (20 s).** The class page. "Maya's 3rd grade teacher spent months figuring out what helps her with multiplication. Then summer comes, and all of that is gone."
2. **Last year's teacher adds a note (20 s).** As Ms. Rivera, type a note about Leo, using a detail the judge makes up. Backup: "Leo loves basketball. He sticks with a problem longer when it's about scoring." Wait for "Saved".
3. **Fresh start (10 s).** Stop the app where the judge can see it. Start it again and switch to Mr. Chen. "Now it's September. Mr. Chen has never met these kids."
4. **Without memory (15 s).** Memory off, upload the syllabus: generic advice only, no student names, "0 memory lookups".
5. **Plan, with memory (35 s).** Memory on. Unit 3 (Fractions) names Maya, Leo and a few others, but not the whole class, and at least one unit flags nobody. Open Maya's page: the skills grid, her strength, what's helped before, each with its source. Approve the plans for the group.
6. **Check (35 s).** Upload the Unit 3 exam. Maya went from ___ to ___: her gap closed. Leo didn't move, so Cubby drafts a new plan for him on its own, and it uses the note from step 2. The teacher approves it.
7. **How we built it, with Entire (30 s).** Open our decision checkpoint (already in a tab, ID written down): what we tried, what we learned, what we changed. If the "How was this built?" box works, ask Cubby about it.
8. **Close (15 s).** "Finding these kids by hand took us ___ minutes. This took ___ seconds."

**If we only get 2 minutes:** skip step 4 and shorten steps 1 and 7. The restart and the checkpoint always stay.
**A new judge arrives:** press Reset; the starting data is back in a few seconds and the demo runs again.

The "wow" moment is: **Leo's plan changes after the exam, and the new one uses the note a judge made up a minute earlier, before the restart.**

**The Entire decision story** (planned, from IDEA.md Part 3): does the skill map make the answers better? Get Unit 3 working without the skill map and commit it, with the answer it gave. Add the skill map, reload, ask again, commit. Log what really changed under "Decision moments". If a better real decision comes up during the build, use that one.

## Screens
Every screen shares a **top bar**: the Cubby name, the teacher switch (Ms. Rivera / Mr. Chen, a simple menu, no login), the class name, the **memory on/off switch** with its lookup count, and a **Reset** button (back to the starting data in a few seconds, with a confirm step).

### Screen 1: My class
- Upload box: "Upload your syllabus or pacing guide".
- After upload, one row per unit: the unit, who needs extra help, the earlier skill behind it, and who is already strong. A unit where nobody needs help says so.
- Clicking a student opens their page.
- **Quick note box:** pick a student, type one line, save. Shows "Saving…" then "Saved", with the teacher's name and date.
- Upload box for the next exam.
- Feels like: a calm overview you can read at a glance.

### Screen 2: Student page
- **Skills over time:** a grid with skills down the side and tests across the top. Each box says Strong, Shaky, Gap or Not tested in words, not only color, and shows when a gap first appeared. A new column appears after the next exam.
- **Strengths:** e.g. "Shapes: strong on every test".
- **What's helped before:** each with the teacher and date.
- **Try this next:** one suggestion, why it fits, its sources, and an **Approve** button.
- **Notes:** who wrote each one and when.
- Cutoffs for Strong, Shaky and Gap are the same everywhere (Claude picks them).

### Screen 3: Did it help?
- Appears after the next exam is uploaded.
- One row per student who had a plan: score before, score after, what was tried, the result.
- **Gap closed:** saved as something that worked for this student.
- **No change:** saved too; then Cubby drafts a different suggestion on its own, using everything remembered about the student, including new notes. The teacher approves or rejects it.

### "How was this built?" box (bonus)
A small box, reachable from the top bar, that answers one question about our development from the decision checkpoint, with the checkpoint ID as its source.

## What the agent does (from the user's view)
- **What it takes in:** the syllabus and exam uploads (typed files, not scans), quick notes, and the teacher's approvals.
- **What it recalls:** each student's past test results by skill, teachers' notes, what's been tried and whether it worked, and how skills build on each other.
- **What it does on its own:** reads uploads, finds gaps, traces them to earlier skills, writes suggestions, compares exams, and drafts a new plan when one didn't work.
- **What it shows while it works:** a clear "working" state on every action (never a frozen screen), and which agent step is running if that's quick to show (Planner reading the syllabus, Coach suggesting, Checker comparing).
- **Where the human stays in control:** the teacher approves or rejects every suggestion and every changed plan. Nothing counts as "tried" until it's approved.
- **What it will never do:** grade students, contact parents, or label a student without showing the test or note behind it.

### Rules the app follows
- Test scores and notes live only in Cubby's memory (Cognee). Nothing reads them from a second copy.
- Plain counting, not AI, decides how many students need help and how much a score changed.
- With memory off, Cubby makes no memory lookups; it sees only the uploaded syllabus.
- Say "improved after", never "improved because of".
- If an exam has too few questions on a skill, say there isn't enough to tell yet.
- If nothing is remembered about a student, say so. Never invent a note or a score.
- Never say "learning style". Say "what's helped before".
- Suggest methods that match the gap. Interests from notes (like basketball) can shape the practice problems.

## Look and feel
- **Vibe:** calm, precise, friendly. Easy to read at a glance.
- **Feels like:** Stripe-level craft (stripe.com), applied to a teacher tool. We adopt its principles (type rhythm, generous whitespace, soft layered shadows, quiet borders, small precise micro-interactions, gradients as soft atmosphere), never its text, assets, logos, illustrations, fonts, code or CSS.
- **Color:** calm indigo as the one accent, with soft indigo-to-violet gradients as background atmosphere only. Neutral surfaces otherwise. Status words (Strong, Shaky, Gap) carry meaning in text, not only color.
- **Scope of the polish:** the top bar and the three app screens (plus the "How was this built?" box). No marketing or landing page.
- **Order of work:**
  1. Write the "feel principles" with numbers (type scale, spacing, radii, shadows, easing, durations) and show the team the summary before restyling.
  2. Design tokens built from the indigo palette.
  3. The top bar, then each screen in turn.
  4. A motion and micro-interaction pass.
  5. A responsive and accessibility pass.
- **Accessibility:** WCAG AA contrast, visible focus rings, 44px tap targets, respects reduced-motion settings, no layout shift while loading.

## Acceptance criteria (the definition of done)
Each line is something Claude can check in the browser or in a fresh process:
- [ ] Past tests and teacher notes load into memory as separate datasets.
- [ ] Every claim on screen comes from a runtime memory lookup and shows its source (test and date, or teacher and date).
- [ ] With memory off, the app names no student and shows 0 memory lookups.
- [ ] With an empty memory, the app can't name any student who needs help.
- [ ] Unit 3 flags Maya, Leo and a few others but not the whole class; at least one other unit flags nobody.
- [ ] A note added as Ms. Rivera before a restart shows up after the restart on the student's page, with her name and date.
- [ ] After the Unit 3 exam: Maya shows as improved; Leo shows no change; Leo's new suggestion differs from his first and uses the live note.
- [ ] Changing the live note changes Leo's new suggestion (proves nothing is hard-coded).
- [ ] The plan and exam results match `docs/answer-key.md` (Lane C's check; the answer key is never shown to or used by the app).
- [ ] Approving a suggestion is saved, and still shown after a restart.
- [ ] Reset brings back the starting data in a few seconds, and the demo runs twice in a row.
- [ ] The decision checkpoint can be opened live, and (bonus) the "How was this built?" box answers with the checkpoint ID as its source.
- [ ] A first-time user can finish the demo flow without instructions in under 2 minutes.
- [ ] While the agent works, the user always sees something happening (never a frozen screen).
- [ ] If memory or the AI call fails or is slow, the user sees a friendly message and can retry.
- [ ] Status words are readable without color; focus is always visible; tap targets are at least 44px; reduced-motion is respected.

## Must-have vs nice-to-have
The team chose to keep the full scope. Build in this order and don't start a later tier until the one before passes its acceptance criteria.

**Tier 1, the demo path (must-have):**
1. Past tests and teacher notes in memory as separate datasets.
2. Teacher switch (Ms. Rivera / Mr. Chen).
3. Quick note box.
4. Syllabus upload that lists who needs help for each unit.
5. Student page: skills over time, strengths, gaps, what's helped, and a suggestion to approve.
6. Exam upload that compares before and after, saves the result, and changes the plan if it didn't work (Screen 3).
7. The source shown for every claim.
8. Memory on/off switch, with the lookup count.
9. Reset button.

These also cover four bonuses for free: **memory that learns**, **agent actions** (Leo's new plan), **visible memory** (sources), and the skill map as **our ontology**.

**Tier 2, bonuses, at the times IDEA.md gives them:**
- **Ontology grounding** with the skill map, from the start (it's also our Entire decision story).
- **Multi-agent shared memory:** Planner, Coach and Checker share one memory, each labeled in the UI; each school's data kept separate.
- **App explains its own development** ("How was this built?"), after 2:00.
- **Entire Trail** with review agents, acting on one finding, around 2:30 (Lane C).
- **Snyk-clean repo**, all day (Lane C).
- **Cognee MCP server**, only if every must-have passes by 2:30.

**Tier 3, nice-to-have, in this order:** "Why?" view that draws the path (Fractions → Multiplication → Maya's test → Ms. Rivera's note); printable 10-minute warm-up for a group; delete button on notes; smart pairing; "Ask about your class" chat box.

**If we run behind, cut in this order** (and tell the team in one line when you cut): Tier 3 items from the bottom up; Cognee MCP; Entire Trail; multi-agent labels (keep one agent); the "Why?" drawing (keep plain source labels); strengths on the student page; the motion pass. **Never cut** the restart, the exam check, the sources, the memory switch, or the Entire checkpoint.

## Out of scope
- Student or parent login, real accounts, real student data.
- Scanned or handwritten tests. Uploads are typed files.
- Essays, and any subject besides math.
- More than one class. We pitch the whole school and build one class.
- A marketing or landing page.
- Everything under "What's next" in IDEA.md Part 2 (principal view, domino warning, slip-or-real-gap, check back, similar kids, sub mode, ask last year's teacher, handoff letter, still true?). Mention them in the pitch; don't build them.

## Claude decides
Anything not covered above (tech, data shapes, file formats, the demo data itself, structure, libraries, the Strong/Shaky/Gap cutoffs) is Claude's call. Claude writes the demo data and `docs/answer-key.md` in the planning session, following IDEA.md Part 5, and shows the team each student's story in one plain line before the lanes split.
