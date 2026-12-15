# Team idea doc

How to read this file:
- **Part 1** is the one-page idea doc. It decides what we build.
- **Parts 2 to 6** are the details: screens, bonus plan, demo script, demo materials, and questions to expect.
- If anything conflicts, RULES.md wins, then Part 1, then the rest.
- **Claude Code writes the actual demo contents** (students, scores, notes, syllabus, exam). This file only maps out what they need to show. Maya, Leo, Ms. Rivera, Mr. Chen, and the fractions story are our storyline.
- Anything in [brackets] gets filled in once the data exists.
- This file will be in a public repo. Everything in it is sample data.

---

# Part 1: The idea

**What we learned at kickoff:** Demo locally. Table judging at 4:45, top 5 on stage at 6:00. Feature freeze at 3:15, submit by 4:15, submissions close at 4:30. Demo length at the table is not confirmed, so plan for 3 minutes.

**Name:** Handoff (placeholder, see Open questions)

**Track:** 7, Open Innovation (the track description lists education)

**One-liner:** Elementary school teachers can walk into a new school year already knowing what each student needs, by using a tool that remembers every past test and teacher note, instead of starting from zero every September.

**Pitch line:** "Every year, students get a new teacher who has to start from zero. We make sure they don't."

**The user, their situation, and the time we save them:**
- **User:** Mr. Chen, a 4th grade teacher. It's September and he has never met these kids.
- **Buyer:** the school. It belongs to the school, so the memory stays when teachers change.
- **Situation:** last year's teacher learned what each kid struggles with and what helps them. Almost none of that reaches him.
- **Time saved:** finding who needs help before a unit means reading years of tests and notes. We will measure this ourselves: ___ minutes by hand vs. ___ seconds in the app. Use only the real numbers.

**Our sources (sample data that Claude Code writes, mapped out in Part 5). One Cognee dataset per source:**
1. `student_tests`: past math tests for one small class, going back a few years
2. `teacher_notes`: short notes from the teachers they had before
3. `syllabus`: the 4th grade math syllabus, uploaded live in the demo
4. `teaching_results`: what the teacher tried and whether scores improved, written by the app as it's used
5. `build_history`: our Entire decision checkpoint excerpt (bonus)

**What the agent learns while it's used:**
- New notes teachers add
- Which suggestion the teacher approved for each student
- Whether that student's score improved on the next exam. This changes what the agent suggests next.

**The product is one loop: plan, help, check.**
1. **Plan:** the teacher uploads the syllabus. For each unit, the app says who will probably need extra help and why.
2. **Help:** for each student, it suggests something that fits what has worked for them before. The teacher approves it.
3. **Check:** the teacher uploads the next exam. The app shows whether each gap closed, saves the result, and changes the plan for anyone who didn't improve.

**The demo, step by step (full script in Part 4):**
1. Ms. Rivera, the 3rd grade teacher, adds a quick note about Leo.
2. Fresh start: we shut the app down and reopen it as Mr. Chen, the new 4th grade teacher.
3. With memory off, he uploads his syllabus and only gets generic advice.
4. With memory on, Unit 3 (Fractions) names the students who need help, why, and what has helped them before. He approves the plan.
5. He uploads the next exam. Maya's gap closed. Leo's didn't, so the agent changes Leo's plan by itself, using the note from step 1.
6. We open our Entire decision checkpoint.

**The wow moment:** Leo's suggestion changes after the exam, and the new one uses the note that was typed a minute earlier, before the restart.

**Before vs. after (what the agent can't do without memory):**
- **Without memory:** "Fractions can be hard. Consider reviewing multiplication." It can't name a single student.
- **With memory, something like:** "[Names] need multiplication review first. Maya missed [x of y] last spring. [What helped her], according to Ms. Rivera."

**What the agent does on its own vs. where the human stays in control:**
- **On its own:** reads uploads, finds gaps, traces them to earlier skills, writes suggestions and warm-ups, compares exams, updates a student's plan when something didn't work.
- **Teacher decides:** approves or rejects each suggestion and each changed plan. Nothing counts as "tried" until the teacher approves it.
- **Never:** grades students, contacts parents, or labels a student without showing the test or note behind it.

**Must-have (everything here is on the demo path):**
1. Past tests and teacher notes loaded in Cognee as separate datasets
2. Switch between "Ms. Rivera" and "Mr. Chen" (a simple menu, no login)
3. Quick note box
4. Syllabus upload that gives a list of who needs help for each unit
5. Student page with skills over time, strengths, gaps, what's helped, and a suggestion to approve
6. Exam upload that compares before and after, saves the result, and changes the plan if it didn't work
7. The source shown for every claim (which test or which teacher's note)
8. Memory on/off switch, for the before and after
9. Reset button that returns to the starting data in a few seconds

**Nice-to-have, in this order, only after every must-have passes:**
1. "Why?" view that draws the path: Fractions → Multiplication → Maya's test → Ms. Rivera's note
2. Printable 10-minute warm-up for a group
3. Delete button on notes
4. Smart pairing (see Part 2)
5. "Ask about your class" chat box

**If we run behind, cut in this order:** warm-up, "Why?" drawing (keep the plain source labels), strengths on the student page. Never cut the restart, the exam check, the sources, or the Entire checkpoint.

**Out of scope:**
- Student or parent login, real accounts, real student data
- Scanned or handwritten tests. Uploads are typed files.
- Essays, and any subject besides math
- More than one class. We pitch the whole school and build one class.
- Everything under "What's next" in Part 2

**Open questions:**
1. **Name:** keep "Handoff" or pick another?
2. **Look and feel:** suggested vibe is calm, clean, and friendly, easy to read at a glance. OK?
3. **Who talks and who clicks in the demo?** (Doesn't affect the build.)

---

# Part 2: Features in detail

## Screen 1: My class
- Top: the teacher's name, class, and the memory on/off switch
- Upload box labeled "Upload your syllabus or pacing guide"
- After upload, one row per unit: the unit name, who needs extra help, the earlier skill behind it, and who is already strong
- Units where nobody needs help should say so. The app should not flag everyone for everything.
- Clicking a student opens their page
- Quick note box: one line of text, pick a student, save
- Upload box for the next exam

## Screen 2: Student page
- **Skills over time:** a grid with skills down the side and tests across the top. Each box says Strong, Shaky, Gap, or Not tested, in words and not only color. It shows when a gap first appeared. A new column appears after the next exam is uploaded.
- **Strengths:** for example, "Shapes: strong on every test"
- **What's helped before:** each with the teacher and date
- **Try this next:** one suggestion, why it fits, and an Approve button
- **Notes:** who wrote each one and when

Claude picks clear cutoffs for Strong, Shaky, and Gap, and uses the same ones everywhere.

## Screen 3: Did it help?
- Appears after the next exam is uploaded
- One row per student who had a plan: score before, score after, what was tried, and the result
- **Gap closed:** save it as something that worked for this student
- **No change:** save that too, then automatically draft a different suggestion using everything remembered about the student, including new notes. The teacher approves it.

## Rules the app has to follow
- **Test scores and notes live only in Cognee.** Don't keep a second copy in another database or file that the app reads from. If the app works without Cognee, we're disqualified.
- **Plain code does the counting, not the AI.** How many students need help and how much a score changed are calculated from what Cognee returned.
- **With memory off, the app makes no Cognee calls.** It sees only the uploaded syllabus.
- **Say "improved after," never "improved because of."** We can't prove what caused it.
- **If an exam has too few questions on a skill,** say there isn't enough to tell yet.
- **If nothing is remembered about a student,** say so. Never invent a note or a score.
- **Don't use the phrase "learning style."** Say "what's helped before."
- **Suggest methods that match the gap.** Interests from notes, like basketball, can shape the practice problems.

## Extra features we brainstormed
**Closest to ready:**
- **Strength bridge:** teach a gap through a strength. For example, if a student is strong in shapes, teach multiplication with rectangles. The "Try this next" suggestion already does a simple version of this.
- **Smart pairing:** match students using tests and notes together. For example, pair someone who is strong in a skill and learns by teaching with someone who does better with a partner.

**What's next (mention in the pitch, don't build):**
- **Principal view:** "Half of 4th grade has the same gap, and it started in the same 3rd grade unit." That means the unit needs fixing, not the kids.
- **Domino warning:** what a gap will hurt later, like decimals in 5th grade
- **Slip or real gap:** tell a one-time mistake from one that keeps coming back
- **Check back:** a 3-question quiz two weeks later
- **What worked for similar kids:** shown without names
- **Sub mode:** a one-page summary for a substitute teacher
- **Ask last year's teacher:** when the app doesn't know, it drafts a question to them and saves the answer
- **Handoff letter:** drafts each student's end-of-year note for the teacher to approve
- **Still true?:** asks teachers to confirm or delete old notes

---

# Part 3: Bonus plan

RULES.md lists nine bonuses. We're planning for eight. The main demo comes first, and no bonus should delay a must-have.

| # | Bonus | How it shows up in our product | When | Owner |
|---|---|---|---|---|
| 1 | Ontology grounding | The skill map (which skills build on which) is our ontology file. The syllabus never says fractions need multiplication, so the app has to get that from the map. | From the start | Lane B |
| 2 | Memory that learns | Exam results are saved as feedback on the suggestion, then Cognee's `improve` runs. Leo's suggestion changes as proof. | Must-have | Lane B |
| 3 | Agent actions | When Leo doesn't improve, the agent updates his plan and drafts a new one without being asked. The teacher approves it. | Must-have | Lanes A and B |
| 4 | Visible memory | Every claim shows its source. The "Why?" view draws the path if time allows. | Must-have | Lane A |
| 5 | Multi-agent shared memory | Three agents share one memory. The **Planner** reads the syllabus, the **Coach** suggests help, and the **Checker** compares exams. Each one reads or writes what the others use. Show which agent did what in the UI. Keep each school's data separate. | From the start | Lane B |
| 6 | App explains its own development | Lane C's checkpoint excerpt goes into `build_history`. A small "How was this built?" box can answer a question about it. | After 2:00 | Lanes B and C |
| 7 | Secure the app (Snyk) | Scan right after Cognee is installed, then every pass. Add as few packages as possible. | All day | Lane C |
| 8 | Entire Trail | Open a Trail, run the review agents, and fix at least one finding. Ask an Entire mentor to help set up the review agents. | Around 2:30 | Lane C |
| 9 | Cognee MCP server | Skip unless every must-have passes by 2:30. Keep all memory code in one place so it can be switched later. | Only if ahead | Lane B |

List every finished bonus in the project summary, because the submission asks for it. Only list ones that really work.

## The decision story for Entire (15% of the score)
We plan to test one real decision: **does the skill map make the answers better?**
1. Get Unit 3 working without the skill map. Commit it and save the answer it gave.
2. Add the skill map, reload the data, and ask the same thing. Commit it.
3. Write down what really changed under "Decision moments."

Whatever happens is the story, even if it surprises us. If a better decision comes up during the build, use that one instead.

---

# Part 4: Demo script (3 minutes)

**Two roles:** the Presenter talks, the Driver clicks.

Once the data exists, Claude fills in the [brackets] and updates any line that doesn't match what's on screen.

### 1. The problem (20 sec)
- **Screen:** title or the class page
- **Say:** "Maya's 3rd grade teacher spent months figuring out that multiplication clicks for her when [what helped her]. Then summer comes, Maya gets a new teacher, and all of that is gone. This happens to every kid, every year."

### 2. Last year's teacher adds a note (20 sec)
- **Do:** as Ms. Rivera, type a note about Leo. Ask the judge to make up a detail, like something Leo loves.
- **If they'd rather not, type:** "Leo loves basketball. He sticks with a problem longer when it's about scoring."
- **Say:** "This is Ms. Rivera, finishing the year. It takes her five seconds."
- **Wait** for the "Saved" message before moving on.

### 3. Fresh start (10 sec)
- **Do:** stop the app where the judge can see it. Start it again and switch to Mr. Chen.
- **Say:** "Now it's September. Mr. Chen has never met these kids."

### 4. Without memory (15 sec)
- **Do:** turn memory off and upload the syllabus.
- **Say:** "Without memory, he gets advice about fractions, but nothing about his students."

### 5. Plan, with memory (35 sec)
- **Do:** turn memory on. Open Unit 3, then Maya's page. Point at the skills grid and the source of each claim. Approve the plans for the group.
- **Say:** "Now it knows [number] students will probably struggle with fractions, because fractions build on multiplication. The syllabus never said that. It came from connecting the skill map, her past tests, and a note from Ms. Rivera. That's Cognee."

### 6. Check (35 sec)
- **Do:** upload the Unit 3 exam. Show Maya, then Leo. Open Leo's new suggestion.
- **Say:** "Now it's November, and the exam is in. Maya went from [before] to [after]. Leo didn't move, so the agent changed his plan by itself. And look, it used the note you gave us before the restart. Next year's teacher gets all of this too."

### 7. How we built it, with Entire (30 sec)
- **Do:** open the decision checkpoint, already loaded in a tab. If bonus 6 works, ask the app about it.
- **Say:** "We tried ___. We learned ___. So we changed ___." Fill this in with what really happened.

### 8. Close (15 sec)
- **Say:** "Finding these kids by hand took us ___ minutes. This took ___ seconds. Every year, students get a new teacher who has to start from zero. We make sure they don't."

**If we only get 2 minutes:** skip step 4 and shorten steps 1 and 7. The restart and the checkpoint have to stay, because the rules require both.

**If we make the top 5:** same demo. Take the Leo detail from someone in the audience.

### If something breaks
| Problem | What to do |
|---|---|
| Saving a note is slow | Keep talking through the story. Time it in rehearsal so we know how long it takes. |
| Wi-Fi or the AI call fails | Play the backup video. |
| The app won't restart | Switch to the second laptop, already running with the starting data. |
| Leo's first suggestion isn't the one we rehearsed | Keep going and read what's on screen. The story works with any first suggestion, because his score doesn't move. |
| A new judge arrives | Press Reset and start over. |

---

# Part 5: Demo materials

**Claude Code writes all of these.** Our job is to say what each one is for and what it has to make happen. Claude decides the scores, the wording, the number of questions, the other students, and the file formats.

**When:** in the planning session, before the lanes split, so everyone builds against the same data. Then Lane B owns `data/`.

**Before moving on,** Claude shows us each student's story in one plain-English line, so we can check that it makes sense.

## The storyline
- **Maya** is our success story. She has a multiplication gap, a strength in something else, and a note from Ms. Rivera about what helped her. After getting help, her gap closes.
- **Leo** is our twist. He has the same gap. The first suggestion doesn't work, so the agent changes his plan. The new plan uses the note typed live in the demo.
- **The rest of the class** makes it believable. A couple more share the gap, at least one is strong, and at least one is fine overall but has a useful note.
- **Ms. Rivera** taught them last year. **Mr. Chen** is new and has never met them.

## What each document is and what it has to do
| Document | What it is | What it has to make happen |
|---|---|---|
| **Past tests** (about 3) | Graded results by student and skill, from earlier grades | Show a gap starting and getting worse over time, so the skills grid tells a story at a glance |
| **Teacher notes** | One or two sentences each, with a teacher and date | Hold what the tests can't show, like what helped, what didn't, and how a kid works best |
| **Skill map** (our ontology) | Which math skills build on which | Be the only place that connects fractions to multiplication |
| **Syllabus** | Mr. Chen's units for the year, as he'd really write it | Trigger the plan. It never mentions earlier skills or who might struggle. |
| **Unit 3 exam** | Graded results after the fractions unit, including some multiplication review | Show Maya's gap closing and Leo's staying the same. It only has scores, not what was tried. |
| **Backup note about Leo** | One line to type if the judge doesn't offer a detail | Give the agent something specific it can clearly use in Leo's new plan |

Past tests, teacher notes, and the skill map are loaded before the demo. The syllabus, the Unit 3 exam, and the note about Leo are added live.

## What the data has to make true in each demo step
1. **The note (step 2):** whatever gets typed about Leo can shape his new plan later, even a detail we've never seen.
2. **Without memory (step 4):** the syllabus alone gives no clue about any student.
3. **Plan (step 5):**
   - Unit 3 flags Maya, Leo, and a few others, but not the whole class.
   - At least one other unit flags nobody, so the app doesn't look like it flags everyone for everything.
   - No single document gives the answer. The gap is in the tests, the reason is in the skill map, and what helps is in the notes.
4. **Maya's page (step 5):** the gap, the strength, and what helped are all easy to spot in a few seconds.
5. **Check (step 6):**
   - Maya's improvement is big enough to see right away.
   - Leo's score stays about the same.
   - Leo's past notes include something that was tried and something different that could work next.

## Guidelines for writing it
- **Small:** about 6 students, and quick to load into Cognee.
- **Realistic:** notes sound like a busy teacher typed them. Include one or two that don't matter to the demo, so the agent has to pick what's useful.
- **No giveaways:** no note says "will struggle with fractions" or anything else the agent should work out itself.
- **Consistent:** names, dates, skills, and scores match across every file.
- **Enough questions per skill** that a score change means something.
- **Easy to show:** a judge could open any file and understand it in 5 seconds. Uploads look like something a teacher would really have.
- **All made up:** no real students, teachers, or schools.

If a different detail would make the demo clearer, Claude can change it, as long as everything in "What the data has to make true" still works.

## The answer key
After writing the data, Claude also writes `docs/answer-key.md`, worked out from the data itself and not by asking the app. It covers:
- Who should be flagged for each unit, and why
- A first suggestion that fits each flagged student, and which note it comes from
- Before and after scores, and who improved
- What Leo's new plan should and shouldn't include

Lane C uses it for testing and owns it after the split. Never load it into Cognee or use it in the app.

**Checks to run on every pass:**
- [ ] With memory off, the app can't name any student who needs help.
- [ ] With an empty Cognee, the app can't either.
- [ ] The plan and the exam results match the answer key.
- [ ] A note added before a restart shows up after it, with the teacher's name and date.
- [ ] Leo's new suggestion is different from his first one and uses the live note.
- [ ] Changing the live note changes Leo's new suggestion. This proves it isn't hard-coded.
- [ ] Reset brings back the starting data, and the demo runs twice in a row.

## What else we need ready for the demo
| Item | Why we need it | When it's used |
|---|---|---|
| Syllabus and Unit 3 exam in one folder on the Driver's desktop | So they're quick to find | Steps 4 to 6 |
| Decision checkpoint, open in a tab, with its ID written down | Required by the rules | Step 7 |
| Time-saved number | Someone who hasn't seen the answer key finds the Unit 3 students by hand from the raw files, timed | Step 8 |
| Backup video | One clean run, recorded after the freeze | Only if something breaks |
| Second laptop with the same app and starting data | Backup | Only if something breaks |

---

# Part 6: Questions we should be ready for

**"Why not just use ChatGPT?"**
"You'd have to paste in every student's tests and notes each time, and it wouldn't learn whether the help worked. Ours builds that up over years and passes it to the next teacher."

**"What about privacy?"**
"Everything today is made up. In a real school, each school's data would stay separate and teachers would only see their own students."

**"What if a bad note follows a kid for years?"**
"Every note shows who wrote it and when, and the app never makes a claim without its source. We'd also ask teachers to confirm or remove old notes each year." Say teachers can delete notes today only if we built it.

**"How do you know your suggestion is why Maya improved?"**
"We don't, and the app doesn't claim that. It says she improved after. Over time, seeing what tends to work for each kid is still useful."

**"Will teachers really write notes?"**
"That's the biggest risk, so a note is one line. Even with no notes, the app still works from tests they already give."

**"Who else does this?"**
"Panorama and i-Ready are the big ones. They're good at showing what a student is missing. We remember what actually helped that student, check if it worked, and hand that to their next teacher."

## Similar products
This comes from a quick look at their websites on December 15, 2026. We haven't used them, so don't claim that nobody else does this.

| Product | What they do | What we focus on |
|---|---|---|
| [Panorama Solara](https://www.panoramaed.com/solara) | Student profiles and an AI assistant built on school data | What teachers learned about each kid, not only the data |
| [i-Ready](https://www.curriculumassociates.com/programs/features) | Groups students by missing earlier skills, using its own test | Works from a teacher's normal tests and remembers what helped |
| [Branching Minds](https://www.branchingminds.com/) | Plans and tracks extra support for struggling students | Every student, with one-line notes |
| [MagicSchool](https://www.magicschool.ai/) | AI tools for making lessons, quizzes, and other materials | Which student needs what, and why |
