# Step 3: plan (planner, fresh session)
Goal: split spec.md into small tasks in `docs/factory/<feature>/tasks/T-NN-name.md` and a task table in plan.md. Follow STRICT RULES.
1. Read `second-brain/Decisions/`, spec.md, the repo's AGENTS.md.
2. Each task = one fresh builder session. Use the template in `task-template.md`. Every task needs ALL fields filled so the builder never asks: status, depends on, risk + why, acceptance checks (commands + expected output), tests to write FIRST, files it may touch / must not touch, model role + effort, decisions already made (do not re-ask), spec links with example inputs/outputs, progress log, question-for-user (empty).
3. plan.md: summary, task table (id, title, status, depends on, risk, role), order, the one standard test command.
4. Unsure about anything: ask the user; never guess. Recommend forgotten tasks (tests, docs, rollback).
5. End with `Next: /factory-recheck` (then `/factory-build`).
