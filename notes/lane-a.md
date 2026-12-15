# Lane A notes

Only Lane A writes this file.

## Decisions

- Moved `shadcn` to devDependencies (it's only needed at build time for its stylesheet). That cleared the 2 high and 1 medium findings it pulled in (diff, open, picomatch).

## Decision moments

## For lane B

- 2:20 PM: the team moved the freeze to **3:45**. PLAN.md now has M5 (3:30, student page real + approvals) and M6 (3:45, POST /exams real + Leo's new plan) above the freeze line. If your /goal prompt says 3:15, go by PLAN.md.

## For lane C

- 2:20 PM: the team moved the freeze to **3:45**. Please update RULES.md ("Our feature freeze") to 3:45. Checkpoint file `data/checkpoint_<id>.md` by 3:10 please; your schedule is in PLAN.md section 2.

## Milestones

From PLAN.md section 2. Tick each with its evidence.

- [ ] M1 (2:55): indigo design tokens, top bar (teacher switch, memory switch with lookups, Reset), Ask Cubby box showing answer + source from POST /ask
- [ ] M2 (3:05): quick note box; student page shell with real notes (author, date)
- [ ] M3 (3:15): My class: syllabus upload, unit rows with sources, generic advice when memory is off
- [ ] M4 (stretch): How was this built? box
- [ ] M5 (3:30): student page real: skills grid, strengths, what's helped, Try this next with Approve
- [ ] M6 (3:45): Did it help? screen with Leo's new plan
