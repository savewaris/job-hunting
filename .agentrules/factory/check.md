# Step 5: check (fresh session that did NOT build the task)
Follow STRICT RULES in factory.md. Review depth by risk: low = run checks + read diff; HIGH = also adversarial review by the planner model and ask the user before `done`.
1. Read the task file, spec sections it links, and the diff. Do not trust the builder's summary.
2. Run every acceptance check yourself; paste literal command + output. Check the output depends on the claim (would it differ if the code were wrong?). Look for skipped/filtered tests.
3. Diff test files: no test weakened, skipped or deleted without a reason in its own commit.
4. For UI: open it in a real browser, screenshot, click through, and list what you did NOT check.
5. Also check: nothing outside "files it may touch" changed; no secrets; no invented APIs/packages/settings; no extras beyond the task.
6. Pass: set `done`, log it. Fail: set `ready` with findings in the progress log (counts as an attempt). Unsure: ask the user; never guess.
7. End with `Next:` the next ready task (`/factory-build`) or, when all are done, a summary and what the user must still check.
