# Step 1: spec (planner, fresh session)
Goal: turn the user's requirement into `docs/factory/<feature>/spec.md` so a worker needs ZERO questions. Follow STRICT RULES in factory.md.
1. Read `second-brain/Decisions/` and the repo's AGENTS.md first. Never re-ask what they answer.
2. Ask size (small / big). First grill the idea with five moves until it is well defined: **define the nouns** (every key term gets one meaning); **probe the boundary** (smallest useful version, what to cut first); **demand a falsifier** (what observation would prove it wrong); **distinguish from neighbours** (how it differs from what already exists, why not extend that); **surface assumptions** (what is taken for granted). Then **play the idea back** in your own words and wait for the user's explicit "yes" before writing the spec. Then interview ONE question at a time, with recommendations, covering:
   - Goal and the actual outcome the user wants; users.
   - Features: in scope / out of scope.
   - Look and behaviour (screens, wording, empty and error states).
   - Tech and data (stack, storage, APIs); for any framework/library choice explain why it fits THIS project.
   - Definition of done and exactly how to check each item (commands, example inputs and outputs).
   - Risk level and why (see HIGH list in factory.md).
   - Architecture for new projects: feature folders, small single-purpose files (aim under 300 lines), tests next to code, one standard test command, nested AGENTS.md for no-touch areas, a plain-language explainer of the structure kept up to date.
3. Recommend things the user forgot (tests, security, rollback, docs, accessibility, backups) with why.
4. Write spec.md with sections: Goal, Users, In scope, Out of scope, Look and behaviour, Tech and data, Decisions made (do not re-ask), Definition of done + checks, Risk, Open questions (must be empty before recheck).
5. Save new durable choices to `second-brain/Decisions/`. End with `Next: /factory-recheck`.
