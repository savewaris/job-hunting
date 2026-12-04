# Step 2: recheck (planner, fresh session; run after spec and again after plan)
Goal: prove the spec and plan are good enough that no worker needs to ask anything. Change nothing without the user. Follow STRICT RULES.
1. Read ALL of `second-brain/Decisions/` (ADRs) first, then spec.md (and plan.md if it exists).
2. Check and report each item pass/fail:
   - Spec vs decisions: any contradiction with a past decision.
   - Spec holes: every section filled; no open questions; each done-item has a runnable check.
   - Plan vs spec: every spec item has a task; no task goes beyond the spec.
   - Each task file: acceptance checks, files may/must not touch, risk, depends-on, model role, decisions already made, spec links with example inputs/outputs; small enough for ONE fresh session.
   - Dependencies: no cycles; order makes sense.
   - Forgotten things: recommend tests, security, rollback, docs, with why.
3. Failure handling: you may fix only mechanical slips (a typo, a missing path that is unambiguous) and log each. Anything needing a choice becomes a question to the user (status `waiting for my answer`); do not hand out tasks until none remain. If research or planner-low cannot settle it, create a `cannot-fix-*` task (see factory.md).
4. Write the result at the top of plan.md under `## Recheck` with date. All pass: `Next: /factory-plan` (after spec) or `/factory-build` (after plan).
