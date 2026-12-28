# Task: Thai jobs first, best fit first

- Status: done
- Agent / CLI: Claude Code
- Date: 2026-12-29
- Branch: feat/thai-first

## Before starting

- Goal (one sentence): make the drafts, inbox and board put reachable Thai junior jobs in front, because no Thai job has ever been applied to.
- Acceptance criteria:
  - Drafting only takes Thailand jobs, best fit first, within the daily limit.
  - Fit score understands Thai places and titles, and junior vs senior/internship.
  - Board cards show fit and salary, link to the job, and sort by fit.
  - Inbox shows Thai items first; items abroad are folded, not deleted.
  - Job-board drafts link to the job page and offer no auto-fill button.
  - Tiddy Studio is in the profile and survives a profile sync.
  - `scripts/sync-profile.mjs` reads its database address from the environment.
- How it will be proven (a real check): new tests, production build, type check, and the page opened in a browser on a copy of the real database.

## After finishing

- Done: everything above. Also moved the company list below the board, and jobs abroad no longer fill "Needs your input".
- Not done: no draft batch was run; auto-fill was not tried on a real application form; `sync-profile.mjs` was only syntax-checked; dead company boards (404) were left in the list.
- Verified by:
  - `npx vitest run` in 2 shards: 434 passed, 6 failed. The 6 (legacy x5, scrape-facebook x1) also failed before this work, because `jobs.json` is empty.
  - `npx next build` exit 0, `npx tsc --noEmit` exit 0. ESLint is not configured in this project.
  - Dashboard opened in Chrome at 1280 and 390 px on a copy of the real database: inbox empty with 47 abroad folded, Thai jobs first in each column, every card has a job link, no sideways page scroll.
- **Next agent starts here:** run "Prepare Wishlist Drafts" with a small limit (it uses Gemini credits, ask the owner first), then go through the Thai drafts with the owner one at a time.
