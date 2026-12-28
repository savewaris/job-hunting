# Task: read job emails from Gmail every day

- Status: done
- Agent / CLI: Claude Code
- Date: 2026-12-29
- Branch: feat/gmail-daily

## Before starting

- Goal (one sentence): once a day, turn JobsDB and JOBTOPGUN alerts into jobs and tell the owner on Discord about interview and test emails.
- Acceptance criteria: the mailbox is opened read-only; each part runs once a day and catches up after a failure; a second run the same day does nothing; the job database is not opened while the app or MCP server uses it; a broken login is reported, not silent.
- How it will be proven (a real check): one real run, a real Discord post, a second run, the scheduled task started once, vitest, typecheck, build.

## After finishing

- Done: `npm run gmail:sync`, run by the Windows task `job-hunting-gmail` (hourly start; each part works once a day). Inbox only, opened read-only.
- Not done: the Spam folder, LinkedIn/Indeed alerts, and employers whose subject has none of the search words.
- Verified by: real run read 14 days of alerts (37 new jobs) and found 0 interview emails; the same search over 120 days lists the known ones; second run did nothing; the scheduled task exited 0 and queued a Discord report. `npx next build` and `npx tsc --noEmit` clean; `npx vitest run` 418 passed, 6 failed (the same 6 that need sample jobs in `jobs.json`, `[]` on main).
- Next agent starts here: the state is in `.agents/gmail-sync.json`, errors in `.agents/gmail-sync.log`. The task needs this script in the main folder, so keep that folder on main.
