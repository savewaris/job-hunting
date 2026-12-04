# Factory: the whole flow (read this first)

Any provider (Claude, Antigravity, Codex) follows these plain files. Claude's `/factory*` skills only point here.
Flow: **spec -> recheck -> plan -> build (one task at a time) -> check**. Files live in `docs/factory/<feature>/` (`spec.md`, `plan.md`, `tasks/T-01-name.md`).

## STRICT RULES (never break)
1. **Never guess what the user wants.** Ask about everything unclear, as many questions as needed, one at a time.
2. **Always recommend** things the user may have forgotten, and say why each fits THIS project. When offering choices (frameworks etc.), mark one Recommended and explain why.
3. **Last line of every reply starts with `Next:`** and names the one command to run.
4. Read `second-brain/Decisions/` (ADRs/decisions) before spec, recheck and plan. Never contradict a decision; if one blocks the work, ask.
5. Only the checker sets a task `done`. A builder may only set `in progress` / `in review`.
6. Write down every duty (handoff, progress) here; hooks may enforce them but other providers have no hooks.

## Size (ask first)
- **Small** (a few files, no money/login/data risk): short spec (goal, done-check), skip plan, one task, check.
- **Big or anything else**: full flow. **Always full flow** if it touches money/prices, login/passwords/personal data/secrets, deleting/overwriting/migrating data, or is public/client-facing (risk HIGH).

## Task status
`todo` -> `ready` (all depends-on done) -> `in progress` -> `in review` -> `done`.
Also `blocked` (waiting on another task) and `waiting for my answer` (a question for the user, written in the task file; move to another task, never decide for the user).

## Model roles (map to the provider's own models)
- **planner** (Claude: Opus, short fresh session): spec interview, recheck, plan. Also HIGH-risk review.
- **builder** (Sonnet low effort, fresh session per task): builds one task from its file.
- **helper** (Haiku subagent): run tests and summarize, git/status chores, tiny edits, searching code.
- **checker**: a fresh session that did NOT build the task (Sonnet; planner if HIGH risk).
Switch models only at the start of a session, never mid-conversation.

## When stuck: 10 attempts per step
One attempt = one try + one check. Ladder inside the 10: normal tries -> research how to fix -> planner at low effort. Still stuck after 10: create a new task `cannot-fix-<what>` with status `waiting for my answer` containing: what failed + exact command and error; what was tried; best guess at cause (labelled GUESS); 2-3 options with a recommendation and why it fits. Then move on to another task.

## Handoff (every provider, after every task and when stopping)
Append to the task's `## Progress log`: date, who (provider/model), what changed, what is next. Set status. Update `plan.md` task table. Another provider must be able to continue from the files alone.
