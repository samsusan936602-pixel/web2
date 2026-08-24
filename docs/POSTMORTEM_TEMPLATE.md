# Post-Mortem Template

Use this template after a complex task, bug fix, deployment, or data import.
Append the completed result to `docs/LESSONS_LEARNED.md` as UTF-8 text.

## Prompt

```text
We just completed [task name].

Please review the full available conversation context, the mistakes we made,
the dead ends we explored, and the final working code/configuration.

Generate a post-mortem entry for docs/LESSONS_LEARNED.md with these sections:

1. Core Error Records / 核心错误记录
   - What did we get wrong?
   - Which assumptions were false?
   - Which files, commands, or environment details caused confusion?

2. Correct Solution / 正确解决方案
   - What finally worked?
   - Include concrete commands, code snippets, config snippets, or file paths.
   - Explain the minimum reasoning needed for a future agent to repeat it.

3. Avoidance Rules / 避坑指南
   - List 3-5 strict rules future agents must follow for similar work.
   - Make each rule actionable and specific.

4. Verification Evidence
   - List tests, builds, typechecks, screenshots, browser QA, logs, or manual
     checks that proved the solution worked.
```

## Entry Structure

````markdown
## YYYY-MM-DD Task Name

### Core Error Records / 核心错误记录

- **Mistake name**: Describe the mistake, false assumption, or missed constraint.
- **Mistake name**: Describe the impact and where it appeared.

### Correct Solution / 正确解决方案

- Describe the final working approach.
- Include exact files, commands, or snippets when useful.

```powershell
example command here
```

### Avoidance Rules / 避坑指南

1. **Rule name**: Specific action future agents must take or avoid.
2. **Rule name**: Specific action future agents must take or avoid.
3. **Rule name**: Specific action future agents must take or avoid.

### Verification Evidence

- `command`: result summary.
- `path/to/file`: what was checked.
- `tmp/qa/example.png`: screenshot evidence, if applicable.
````

## Quality Bar

- Do not write vague advice such as "be careful" or "handle edge cases".
- Include concrete evidence and paths.
- Keep permanent rules short enough to promote into `AGENTS.md` when needed.
- Verify the final file is UTF-8 readable:

```powershell
Get-Content -Raw -Encoding UTF8 docs\LESSONS_LEARNED.md
```
