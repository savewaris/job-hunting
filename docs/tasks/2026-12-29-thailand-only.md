# Task (small fix): discovery saves Thailand jobs only

- Status: done
- Agent / CLI: Claude Code
- Date: 2026-12-29
- Branch: feat/thailand-only

## Before starting

- Goal (one sentence): the job scan saves only jobs located in Bangkok/Thailand (owner, 2026-12-29: "I want Thai jobs"); 65 of the 85 saved jobs were abroad or worldwide remote.
- Acceptance criteria: a job whose location does not name Bangkok/Thailand is never saved, also when only its description says so, or the career page gives no location and the company has no Thai hint; jobs already saved are not touched.
- How it will be proven (a real check): tests, then a real scan against a copy of the owner's data.

## After finishing

- Done: discovery saves only roles located in Bangkok/Thailand; an unknown location no longer counts as Bangkok. Old jobs are kept.
- Verified by: typecheck and build pass; vitest 404 of 410. The other 6 (legacy.test.ts, scrapeRoutes.test.ts) need a filled `src/domain/jobs/jobs.json`, which is `[]` in git; both files pass 12 of 12 with it filled. Real scan on a copy of the owner data: 46 new jobs, all Thailand, 7 companies.
- Next agent starts here: make those 6 tests use their own sample data; a next job source could be job-alert emails.
