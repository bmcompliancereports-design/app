---
name: web-edit
description: Surgical website and layout edits with minimal token use
disable-model-invocation: true
---

# Web Edit

Make targeted website and layout changes using as few tokens as possible.

## Rules

1. **Scope reads tightly.** Read only the exact files the user mentions. Do not scan, list, or grep unrelated folders. If a needed file is unclear, ask instead of exploring.
2. **Edit surgically.** Change only the lines the request requires. Never rewrite, reformat, or reorder untouched sections. Prefer small exact-string edits over full-file writes.
3. **Preserve the design system.** Keep existing design tokens (colors, spacing, radii, shadows), typography (families, sizes, weights, line heights), and motion timing (durations, easings, delays) unless the user explicitly asks to change them. Reuse existing tokens and classes before adding new values.
4. **Reply concisely.** After editing, list only the changed files and a one-line summary of what changed in each. No recaps, no full-file dumps, no unrequested suggestions.
5. **Keep build output quiet.** When building or running checks, suppress noisy logs (e.g. pipe through `tail`, use `--silent`/`--quiet`). Show only errors or the final build status.

## Reply format

```
Changed:
- path/to/file.ext — what changed
Build: pass | fail (error excerpt)
```
