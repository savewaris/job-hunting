# Task: read JobsDB and JOBTOPGUN job-alert emails

- Status: in progress
- Agent / CLI: Claude Code
- Date: 2026-12-29
- Branch: feat/job-alert-emails

## Before starting

- Goal (one sentence): turn a job-alert email into saved Thai jobs, without ever opening the job board.
- Acceptance criteria: real JobsDB and JOBTOPGUN emails give the right title, company and location; importing twice adds nothing; no network calls; portal jobs get a cover letter to approve but no bot opens or fills the portal page.
- How it will be proven (a real check): vitest with fixtures cut from real emails, full suite, typecheck, build.
- Changed from the plan: JOBTOPGUN replaces JobThai, because no JobThai alerts arrive in the owner's inbox.

## After finishing

- Done / not done: JobsDB and JOBTOPGUN alert emails become jobs through `POST /api/jobs/alert-email`; job-board jobs never reach the live check or the form bot. Not done: fetching emails from Gmail (access method is the owner's choice), LinkedIn/Indeed/KBank alerts, flagging interview and test replies.
- Verified by (command and its real result): `npx tsc --noEmit` clean; `npx next build` compiled; `npx vitest run` 415 passed, 6 failed. The 6 (`scrapeRoutes` 1, `legacy` 5) need sample jobs in `src/domain/jobs/jobs.json`, which is `[]` on main.
- Next agent starts here: connect the email source to `ingestAlertEmail`, then add the reply flagging.
