# Decision checkpoint 01M9XV782J12WWGFZNFPPWZF7G

Entire checkpoint ID: 01M9XV782J12WWGFZNFPPWZF7G. It is linked to commit 28f4b85, "Change the git rule: each lane works on its own branch and merges into main through GitHub".

Open it with: `entire checkpoint explain 01M9XV782J12WWGFZNFPPWZF7G`

## What we tried
The first Claude session pushed straight to `main` and the push was rejected. Claude first said GitHub was protecting `main`. A teammate asked how to remove the protection, so Claude checked GitHub: there were no branch protection rules and no rulesets.

## What we learned
The block came from Entire, not GitHub. Our pushes go through Entire's copy of the repository, and Entire always protects the default branch of a copy that mirrors GitHub. No setting turns it off. Claude's first answer was wrong, and it said so.

## What we changed
We changed how the team works. Each lane now works on its own branch (`lane-a`, `lane-b`, `lane-c`) and merges into `main` through GitHub. We merge with normal merge commits only, never squash or rebase, because that changes commit IDs and would break the link between each commit and its Entire checkpoint. The new rule is in CLAUDE.md under "Git".

## Why it matters for Cubby
Entire links every commit to the prompts and decisions behind it. If the team had squashed commits, the "How was this built?" answer could no longer point to a checkpoint.
