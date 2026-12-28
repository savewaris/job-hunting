# Task: remind about interview and test deadlines every day

- Status: done
- Agent / CLI: Claude Code
- Date: 2026-12-29
- Branch: feat/deadline-reminder

## Before starting

- Goal (one sentence): list interview and test emails on Discord every day with their next date, until the owner archives them in Gmail.
- Acceptance criteria: English and Thai dates (Buddhist years too) are read; reminders stop after the date, or after a week when there is none; nothing in the mailbox is changed.
- How it will be proven (a real check): the owner's real past emails, vitest, build, the scheduled task.

## After finishing

- Done / not done: done. The owner approved opening the full text of these emails. Dates inside attachments are not read.
- Verified by: real emails from June to October gave the right dates where the text had one; a rehearsal dated 2026-09-27 listed 5 reminders; the scheduled task ran with 0 due today. Build and typecheck clean; the last full test run had only the 6 known `jobs.json` failures plus one wrong new test, since fixed (17 of 17 in that file).
- Next agent starts here: `nextDateIn` in `src/domain/jobs/gmailSync.ts`; add a test line for any date format it misses.
