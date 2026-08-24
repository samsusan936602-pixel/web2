# AI Memory Workflow

This project uses a simple memory loop:

1. Extract lessons at the end of meaningful work.
2. Store those lessons in project and global memory files.
3. Reload the memory at the start of the next related task.

The goal is not to make the AI "remember" magically. The goal is to keep the
highest-value context in files that future agents can reliably read.

## 1. Post-Mortem Extraction

At the end of a completed project phase, complex bug fix, deployment, or product
data import, ask the current agent to produce a concise post-mortem while it
still has the full conversation context.

Use `docs/POSTMORTEM_TEMPLATE.md` as the fixed prompt and output structure.
Append the result to `docs/LESSONS_LEARNED.md` in UTF-8.

The post-mortem must capture:

- What went wrong.
- What finally worked.
- Commands, code snippets, file paths, or config values that mattered.
- Three to five future avoidance rules.
- Verification evidence.

## 2. Project-Level Memory

Project-specific memory belongs in this repository:

- `AGENTS.md`: Codex startup rules and hard constraints.
- `docs/NEXT_CHAT_HANDOFF.md`: freshest state for the next chat.
- `docs/LESSONS_LEARNED.md`: historical post-mortems.
- `docs/POSTMORTEM_TEMPLATE.md`: reusable post-mortem prompt.
- `docs/AI_MEMORY_WORKFLOW.md`: this workflow.

When a lesson becomes a permanent project rule, update `AGENTS.md`. Keep
implementation details, examples, and historical context in `docs/`.

## 3. Global Memory

General reusable practices belong outside the project in:

```text
D:\codex-project\AI_Memory\
```

Global files should describe workflows and personal preferences that apply
across projects. They should not include `web2`-specific business rules,
category names, product data paths, or deployment assumptions.

## 4. New-Chat Memory Wakeup

For Codex in this project, start by reading `AGENTS.md`; it points to the
project memory files in the correct order.

For a generic web AI session, paste the relevant global memory file first, then
paste the current project handoff if the task is project-specific.

Suggested first message for a future `web2` chat:

```text
Before starting, read AGENTS.md, then follow its startup reading order. Treat
docs/NEXT_CHAT_HANDOFF.md as the freshest project state and preserve all
non-negotiable project rules.
```

## 5. Maintenance Rules

- Keep memory files UTF-8 readable.
- Prefer short, directive rules over long narrative history in `AGENTS.md`.
- Keep historical mistakes and final fixes in `docs/LESSONS_LEARNED.md`.
- If a lesson only applies once, leave it in the handoff or post-mortem; do not
  promote it to a permanent rule.
- After appending memory, verify the files can be read with PowerShell
  `Get-Content -Raw -Encoding UTF8`.

