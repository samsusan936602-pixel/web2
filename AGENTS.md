# Codex Project Rules And Memory

This file is the project-level memory entrypoint for Codex agents working in
`D:\codex-project\web2`.

## Startup Reading Order

Before implementing changes in this project, read these files in order:

1. `docs/NEXT_CHAT_HANDOFF.md`
2. `docs/LESSONS_LEARNED.md`
3. `docs/AI_MEMORY_WORKFLOW.md`

Treat `docs/NEXT_CHAT_HANDOFF.md` as the freshest source of project truth.
`docs/LESSONS_LEARNED.md` contains useful history, but some older Chinese text
has encoding damage. Do not rewrite that file wholesale unless explicitly asked;
append new lessons as clean UTF-8 text.

## Required Post-Mortem Habit

After a complex task, bug fix, deployment, data import, or any work that reveals
a repeatable lesson, append a post-mortem entry to `docs/LESSONS_LEARNED.md`.
Use `docs/POSTMORTEM_TEMPLATE.md` for the structure.

Every post-mortem entry must include:

- Concrete mistakes or failed assumptions.
- The final working solution, including commands or code/config snippets.
- Three to five avoidance rules for future agents.
- Verification evidence: commands run, test results, screenshots, or relevant
  files checked.

## Non-Negotiable Project Rules

- Do not add new public product categories. Current categories are `Earrings`,
  `Necklaces`, `Rings`, `Bracelets`, and `Pearls`.
- Do not expose source URLs, marketplace URLs, source domains, source audit
  fields, or internal notes in public catalog data or public UI.
- Do not use unsupported product claims such as `hypoallergenic`, `solid gold`,
  `real diamond`, or `Made in USA` unless business/legal proof is provided.
- Do not stretch product images. Standalone product images should render without
  distortion; contact sheets require deterministic crop logic.
- If `npm run build` is run and browser QA continues afterward, restart the
  local dev/start server before validating pages.
- Do not use destructive git commands such as `git reset --hard` or
  `git checkout --` in this repo. The worktree has many untracked files.

## Encoding Rule

All memory files must be readable as UTF-8. On Windows PowerShell, verify with:

```powershell
Get-Content -Raw -Encoding UTF8 AGENTS.md
Get-Content -Raw -Encoding UTF8 docs\AI_MEMORY_WORKFLOW.md
```

