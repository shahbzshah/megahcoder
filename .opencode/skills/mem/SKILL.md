---
name: mem
version: 1.0.0
description: |
  Per-project external memory. Splits work notes into topic-based markdown files under
  the current project's memory/ folder. Saves context window by recalling only the
  needed chapter. Subcommands: save, recall, update, split, index, catchup, visualize.
  Separate from OpenCode's session history — this is for code/deployment/decision records.

  Triggers: "save to memory", "remember this", "where were we", "memory dump".
---

# mem — Per-project External Memory

## MegahCoder adaptation (read first)

This skill is adapted from wjb127/claude-mem for OpenCode. What changed and why:

- **Paths are OpenCode paths.** The skill lives in `~/.config/opencode/skills/mem/`
  (bundled in the MegahCoder fork at `.opencode/skills/mem/` and copied to the
  global skills dir at boot). There are no `~/.claude/` paths anywhere in this file.
- **No Stop hook.** Claude Code's Stop hook does not fire in OpenCode, so the
  auto-suggest hook is dropped entirely: the hook scripts are not included, and
  there is nothing to install. Use `/mem` explicitly after significant work.
- **Memory chapters are COMMITTED.** Upstream auto-registers `memory/` in
  `.gitignore`. MegahCoder does the opposite on purpose: chapters live under
  `<project>/memory/` and are committed in the project repo, so they survive
  Render restarts (Render free has no persistent disk). Never add `memory/` to
  `.gitignore`. If it is already ignored, flag it and ask before removing the entry.
- **No secrets in memory, ever.** The `.gitignore` rule was the upstream's
  secrets protection; the replacement is this rule: never write secrets, tokens,
  keys, passwords, or credentials into a memory chapter. If work involved a
  secret, record that it exists and where it lives (e.g. "Render env var
  `MEGAHAI_API_KEY`"), never the value.

## Identity

Different from OpenCode's session history (conversation flow, what was said).

- **Session history**: what happened in this conversation.
- **`/mem` (this skill)**: per-project code/deployment/decision records as split markdown files
  → recall only the chapter you need → save context window

The skill is global but **data is per-project**. Storage location is based on the **current working directory (pwd)**, written under `memory/`.

## Hard Rules

1. **Location**: `<pwd>/memory/`. If project root differs, prefer `git rev-parse --show-toplevel`.
2. **Naming**: `NN-<kebab-case>.md`. NN is 2 digits (`01-`, `02-`...). Next number = current max + 1.
3. **Header template**:
   ```markdown
   # <Title>

   **Last updated**: YYYY-MM-DD

   <One-line summary — what this document is>
   ```
4. **Footer (optional)**:
   ```markdown
   ## See also
   - `XX-other.md` — cross-reference
   ```
5. **Size limit**: > 8KB → suggest split. If user declines, save as-is.
6. **Committed, not ignored**: `memory/` stays tracked in git. Never add it to `.gitignore`.
   Never write secrets, tokens, keys, or passwords into a chapter.
7. **README.md is the always-fresh index**: regenerate on add/rename/delete.
8. **"When to open" hints**: 1-2 lines of grep-friendly keywords at the top of each file.

## Subcommands

### `/mem` (no args) — Smart Auto-Router

Inspects state and picks the right action. User types short command once.

**Routing logic (top to bottom):**

1. `memory/` folder **does not exist** → auto `init`
   - Create folder, write README skeleton
   - End. Hint: "Initialized. From next `/mem`, work will auto-save."

2. `memory/` exists + **meaningful work detected since last save** → auto `save`
   - "Meaningful work" criteria:
     - Previous assistant turn used `Edit` / `Write` / `Bash` (git commit/deploy)
     - `git diff --stat` shows ≥ 10 changed lines
     - Conversation contains explicit signals like "deployed", "fixed bug", "added feature"
   - Auto-infer topic from recent conversation → create new `NN-<kebab>.md`
   - Apply 8KB gate (same as `save`)
   - Auto-update README index
   - Output: "Saved: `memory/NN-<name>.md` (X.X KB)"

3. `memory/` exists + no save-worthy work (clean state) → fallback to `catchup`
   - Output `memory/README.md` only (quick reference + index table)
   - New session pattern

**Principles:**
- One call = one action. `init` and `save` never co-occur (user needs to call `/mem` once more).
- Auto-save must output 1 line confirming the file. Never silent.
- If ambiguous → ask user instead of auto-saving.

**Explicit calls when needed:**
- `/mem catchup` — clean state but want to see README anyway
- `/mem init` — force re-init (rarely needed, auto-router handles it)
- `/mem save <topic>` — override auto-inferred topic name

### `/mem init` (explicit)

Auto-router usually handles it, but explicit re-init is supported.

1. Create `<project>/memory/` (skip + warn if exists)
2. Confirm `memory/` is NOT in `.gitignore`; if it is, ask before removing the entry
3. Write README template (confirm before overwrite)
4. Hint: "Initialized"

### `/mem save <topic> [--file NN-<name>.md]`

Save the immediately preceding work/conversation as a new file.

1. Topic → filename suggestion (`NN-<kebab>.md`)
2. Recent conversation → draft body
3. Insert header
4. If projected size > 8KB:
   - "This is X KB. Split suggestion: part A (~3KB), part B (~4KB). Which?"
   - Confirm with user, then split or save as-is
5. Save → update README index
6. Output: "Saved: `memory/NN-<name>.md`"

### `/mem recall <keyword>`

Grep-based pinpoint instead of reading everything.

1. `grep -l -i "<keyword>" memory/*.md` to find candidates
2. 0 candidates → "No match. Show README?"
3. 1-2 → read those files only, answer
4. ≥ 3 → list with first-line titles, ask user to pick
5. **NEVER read all files at once** (compact prevention)

### `/mem update <file pattern or keyword>`

Detect stale chapters by comparing to current code.

1. Read matching files
2. Compare to current state (`git diff`, filesystem)
3. Highlight mismatches: "this line says X but the code is Y now"
4. Confirm with user, apply edits
5. Auto-update header date

### `/mem split <file>`

Split an oversized file by semantic groups.

1. Read target file
2. Suggest groupings by `##` section headers
3. Confirm → create new files + simplify original into an index page
4. Update README index

### `/mem index`

Regenerate `README.md` automatically.

1. `ls memory/*.md`, extract title + "When to open" keyword for each
2. Update index table
3. Preserve "Quick reference" section

### `/mem visualize` (alias: `/mem viz`)

Bird's-eye map of memory. Only reads `README.md` — never opens individual files (compact prevention).

1. Read `memory/README.md` only
2. Auto-categorize files into 5-6 buckets based on filename/description:
   - Deployment/Operations
   - Security/Rules
   - Accounts/Identifiers
   - Infrastructure/External
   - Features
   - Operational know-how (gotchas, handoff, workflow)
   - Other (if needed)
3. Output ASCII tree diagram (project root → category → file)
4. One-line summary table (filename + 1-line keyword summary)
5. "Common scenarios" section — category combos (e.g., new deploy → 01+09, incident → 02+07)
6. Footer hint: `/mem recall <keyword>` for pinpoint

**Rules:**
- Never read individual files. README one-liners only.
- Max 5-6 categories. Don't over-split.
- One-screen output. ≥ 10 files → category-only tree + separate file table.
- Box/table width ≤ 90 chars for terminal.

### `/mem rm <file>`

Delete with 1-time confirmation. Updates README index.

## README.md Template

```markdown
# memory/

External memory managed by `/mem` skill. Topic-split markdown files.
Recall only the chapter you need → save context window.

Committed in the project repo — do not gitignore (chapters survive Render
restarts). Never write secrets, tokens, or keys into a chapter.

## Quick Reference

- Entry point: <URL or N/A>
- Deploy: <how>
- Repo: <github URL>

## File Index

| File | When to open |
|---|---|
| (auto-updated) | (auto-updated) |

## Usage

- Restore context: `/mem catchup`
- Keyword search: `/mem recall <keyword>`
- New memo: `/mem save <topic>`
- Visualize: `/mem visualize`
```

## Safeguards

- **Committed memory** → chapters survive restarts; never gitignore `memory/`
- **No secrets in chapters** → record where a secret lives, never its value
- **8KB size gate** → no compact triggers
- **Recall is grep-first** → never read all at once
- **Delete requires confirmation**
- **Split preserves a simplified index page** → no information loss

## Usage Example

```
# First call in new project → auto-init
> /mem
✓ memory/ created, README skeleton written
✓ Next /mem will auto-save your work

# After work → auto-save
> /mem
✓ Analyzed last conversation: "server deployment flow"
✓ Saved: memory/01-server-deployment.md (3.2 KB)
✓ README index updated

# New session (no work) → auto-catchup
> /mem
[ memory/README.md output — quick reference + index ]

# Bird's-eye view
> /mem viz
[ ASCII tree + category breakdown + scenarios ]

# Pinpoint recall
> /mem recall "kakao login"
[ opens memory/07-auth-providers.md only — others untouched ]

# Stale detection
> /mem update "auth"
[ checks files 04, 06, 07 against code → shows mismatches → applies edits ]
```
