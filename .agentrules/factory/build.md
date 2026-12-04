# Step 4: build (builder, fresh session, ONE task)
Follow STRICT RULES in factory.md.
1. Pick the first task with status `ready` (all depends-on `done`) in `docs/factory/<feature>/tasks/`. Read ONLY: that task file, spec sections it links, factory.md, AGENTS.md. Read `second-brain/Decisions/` if the task links one.
2. Set status `in progress`. Write the task's tests FIRST and run them: new-behaviour tests must fail. Commit tests alone. Never weaken or delete a test to pass.
3. Implement only what the task lists; touch only "files it may touch". Use helpers for searching/tests.
4. Question you cannot answer from the files: write it in `## Question for the user`, set `waiting for my answer`, take another ready task. Never decide for the user.
5. Failing check: attempt ladder from factory.md (10 per step), then a `cannot-fix-*` task.
6. Done: run the acceptance checks, paste the literal command and output in the progress log, set `in review`, add the Handoff log entry. Do NOT set `done`.
7. End with `Next: /factory-check`.
