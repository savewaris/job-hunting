# Task (small fix): list Tiddy as two projects

- Status: done
- Agent / CLI: Claude Code
- Date: 2026-12-29
- Branch: feat/tiddy-two-projects

## Before starting

- Goal (one sentence): letters can mention the Tiddy mobile app and the song link page as two separate projects.
- Acceptance criteria: the profile lists both first, and the demo link belongs to the web page.
- How it will be proven (a real check): type check and the full test run.

## After finishing

- Done / not done: done.
- Verified by (command and its real result): `npx tsc --noEmit` passes. `npx vitest run`: 433 pass, 7 fail; the same 7 fail on clean main (legacy.test.ts 5, scrapeRoutes.test.ts 1, mcp/server.test.ts 1).
- Next agent starts here: those 7 old failures are not looked into yet.
