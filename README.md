# Cubby

Every year, students get a new teacher who has to start from zero. Cubby makes sure they don't.

Cubby is a school memory for elementary teachers, built on Cognee. It remembers every past test and teacher note, so a new teacher knows who needs help before the unit starts, and why.

**Status (draft):** in progress. Demo script is in SPEC.md.

## How it uses memory
- One Cognee dataset per source: `student_tests`, `teacher_notes`, `syllabus`, plus the skill map.
- Answers are recalled from Cognee at runtime and show their source.
- Memory lives on disk, so it survives a restart.

## Run it
See CLAUDE.md "Commands": `./dev.sh`, then open http://localhost:3000.

## Built with Entire
Every commit links to an Entire checkpoint with the prompts that produced it.

_Time saved (by hand vs. in the app): to be measured on demo day._
