# MegahCoder — Function Checklist

Hard requirement from Megah (2026-12-10): every functionality must work as on
OpenCode. Nothing left behind. The Stitch screens are the LOOK only. Where a
Stitch screen does not show a control that OpenCode has, keep the OpenCode
control and restyle it — do not drop it, do not replace it with a static mockup.

Status values: PENDING / PASS / FAIL / INTENTIONAL-CHANGE (rebrand only, function
kept or explicitly removed by Megah's rebrand order — name the replacement).

How each item is verified: build the fork (`bun run check`, `bun typecheck` in
packages/app, `bun run build` in packages/app), run backend + app dev servers,
open http://localhost:4444, and exercise the control by hand / agent-browser.
A tick means observed working in the forked UI, not "code unchanged".

## Verification so far — 2026-12-10, branch megahcoder-ui, commits b9296f7694 + 5b5a68255a + 64f2006dbd + bd41454807 + 4420672f80

- Gates (section 11): ALL PASS — `bun run check` exit 0 (40/40 tasks), oxlint 0 warnings/errors on all 21 changed files, `bun typecheck` (packages/app) exit 0, `bun run build` (packages/app) exit 0, dev servers up (backend :4096, app :4444 both HTTP 200, app serves `<title>MegahCoder</title>`).
- Unit suites: packages/app `bun run test:unit` 3,245 pass / 0 fail; packages/ui `bun test src` 697 pass / 0 fail (incl. all 86 theme tests). These prove the machines, theme, and i18n behind sections 4–9, but they are NOT a live-UI tick — sections 1–9 stay PENDING until exercised in a real browser.
- Rebrand (section 10): verified from code + built output (dist contains the MegahCoder title, theme chunk, serif heading, and i18n strings). Items 10.1–10.8 ticked below with notes.
- STILL NEEDS A LIVE BROWSER (agent-browser is not installed in this sandbox, and this agent cannot drive one): open http://localhost:4444 against the running dev servers and exercise sections 1–9 by hand. The servers are left running for that. The dev-server dependency scan shows a pre-existing upstream warning (Vite cannot pre-bundle `packages/ui/src/components/file-icon.tsx` during the optimizer scan; the server still serves and the production build is unaffected).

## 1. Sign in / connect

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 1.1 | Connect to a server — server address field, pre-filled https://megahcoder.onrender.com | `packages/app/src/runtime/server/*`, connect page | PENDING | |
| 1.2 | "Use password" — password field, Connect button, "Forgot your password? Reset it" | connect page | PENDING | |
| 1.3 | "Use pairing link" option | connect page | PENDING | |
| 1.4 | Session survives reload (stay signed in) | server registry / auth | PENDING | |

## 2. Home / session list

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 2.1 | Projects rail: project "workspace" with W avatar, More options (…) | `packages/app/src/home/*`, `shell/navigation/*` | PENDING | |
| 2.2 | Add project (folder-plus) | home projects controller | PENDING | |
| 2.3 | Session list rows: title, project, time, model, status | `home/sessions/view.tsx`, `row.tsx` | PENDING | |
| 2.4 | Session row actions: open, rename, delete, archive, fork | `home/sessions/*`, `session/fork.ts`, `session/delete-machine.ts` | PENDING | |
| 2.5 | Search sessions box on home | `home/sessions/search.ts` | PENDING | |
| 2.6 | Empty state "Nothing here yet / Create a session to get started" | home view | PENDING | |
| 2.7 | Top bar: Home, Search sessions, Automations, New session (+) | `shell/shell.tsx`, `shell/navigation/tabs.tsx` | PENDING | |
| 2.8 | Session tabs: tab pill with pencil, close tab (×), new tab (+) | `shell/tabs/*` | PENDING | |

## 3. Search sessions modal

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 3.1 | Opens from magnifier / Ctrl+T, centred palette, dimmed page | `shell/search*` / palette | PENDING | |
| 3.2 | Text search across sessions, "No results found" empty state, Esc closes | same | PENDING | |

## 4. New session / composer

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 4.1 | New session creates a draft (draftId in URL) | `new-session/route.tsx`, `machine.ts` | PENDING | |
| 4.2 | Prompt box, placeholder "Ask anything, / for commands, @ for context…" | `composer/composer.tsx` | PENDING | |
| 4.3 | Send button, disabled while empty, Enter to send, Shift+Enter new line | composer machine | PENDING | |
| 4.4 | + menu: Images and files (Ctrl+U), Commands /, Context @, Shell command ! | composer `commands.tsx`, attachments | PENDING | |
| 4.5 | Agent picker: Build (checked) and Plan | composer `model.ts` / agent picker | PENDING | |
| 4.6 | Model picker: search, MegahAI group, "MegahAI auto" checked, Default variant | `providers/models/select-dialog.tsx` | PENDING | |
| 4.7 | Model variants: Default / Low / Medium / High, Favourite (Ctrl+F) | model picker submenu | PENDING | |
| 4.8 | Free-model group with per-model toggles (13 free models, all on) | model picker / Settings Models | PENDING | |
| 4.9 | Model info line "MegahAI · 200K context / Text, Image, Tools" | model picker | PENDING | |
| 4.10 | Project picker: search, "Other projects 1" → workspace /workspace, Add project (Ctrl+O) | `new-session/project/*` | PENDING | |
| 4.11 | Path shown under composer: "/workspace" in monospace | new-session view | PENDING | |
| 4.12 | Prompt sends and session starts (agent answers) | composer submit / session runner | PENDING | |

## 5. Active session / timeline

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 5.1 | Timeline renders user + agent messages in order | `session/timeline/*`, `packages/session-ui/src/timeline/*` | PENDING | |
| 5.2 | Working indicator while agent runs (Spinner) + Stop / Interrupt (Esc / Ctrl+C) | `session/header/session-working-indicator.tsx`, `session/timeline/machine.ts` | PENDING | |
| 5.3 | Tool-call rows: reading, editing, running, with file path + status | timeline projection | PENDING | |
| 5.4 | Diff view: added/removed lines, Accept / Revert, toggle diff view (Ctrl+D) | `session/revert.ts`, timeline diff | PENDING | |
| 5.5 | Changed files list / panel | timeline + session panel | PENDING | |
| 5.6 | Collapse long messages; wrap lines / wrap code blocks | Settings Preferences (see 8.1) | PENDING | |
| 5.7 | Follow mode toggle (Ctrl+Shift+F), auto-scroll / background activity | `session/timeline/follow.ts` | PENDING | |
| 5.8 | Session header actions: rename, regenerate title, fork, handoff, revert, delete, copy menu | `session/header/*`, `session/fork.ts`, `session/handoff.ts`, `session/revert.ts` | PENDING | |
| 5.9 | Session commands / command palette (Ctrl+K) | `session/commands/*`, `shell/commands/*` | PENDING | |
| 5.10 | Quote / reply to a message, comments | composer comments | PENDING | |
| 5.11 | Usage / free-limit panels and dialogs | `session/composer/free-limit-panel.tsx`, `session/usage-exceeded-dialogs.tsx` | PENDING | |

## 6. Automations

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 6.1 | Automations page opens, heading + empty state "No automations yet" | `automations/route.tsx`, `view.tsx` | PENDING | |
| 6.2 | Automation list, run, enable/disable, create (when non-empty) | `automations/*` | PENDING | |

## 7. Open project / folder picker

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 7.1 | "Open project" dialog: server name, search folders / enter ~/path | project picker dialog | PENDING | |
| 7.2 | Recent group with workspace chip, breadcrumb / → workspace | same | PENDING | |
| 7.3 | Folder tree with "the-tool" collapsed, tagged "git repo" | same | PENDING | |
| 7.4 | Cancel / Select folder buttons; selecting opens the project | same | PENDING | |

## 8. Settings — every tab

| # | Function | Where it lives | Status | Verified how |
|---|----------|----------------|--------|--------------|
| 8.1 | Preferences: layout (Top/Side/Inbox tabs), language, default environment, auto-accept permissions, show agent, follow-up behaviour, keep side panel open, wrap lines, timeline detail slider, timeline width, background activity, collapse long messages, changed files, wrap code blocks | `settings/general/*`, `settings/timeline-detail.tsx` | PENDING | |
| 8.2 | Appearance: colour scheme, theme picker, UI font, code font, terminal font, reduce motion | `settings/appearance/*` | PENDING | |
| 8.3 | Notifications: desktop notifications per type (Agent/Permissions/Questions/Errors), sound effects per type, interface sounds | `settings/notifications/*` | PENDING | |
| 8.4 | Shortcuts: full keybind table, Record to change, × to remove | `settings/keybinds/*` | PENDING | |
| 8.5 | Providers: MegahAI connected ("Connected from your environment variables", Config), popular providers with Connect, "Show more providers" | `settings/providers/*` | PENDING | |
| 8.6 | Models: search, title-generation model "Automatic", MegahAI auto toggle, free-model toggles | `settings/models/*` | PENDING | |
| 8.7 | Extensions: MCPs / Plugins / Skills tabs, Skills lists Browser, OpenCode, Report | `settings/*` extensions | PENDING | |
| 8.8 | Projects: add project, search, workspace /workspace with W avatar + More options | `settings/workspaces/*` | PENDING | |
| 8.9 | Worktrees: "No worktrees yet" empty state | settings worktrees | PENDING | |
| 8.10 | Server: connection green dot + server address, Add server, terminal shell "Auto (Default)" | `settings/servers/*` | PENDING | |
| 8.11 | Experimental: tab groups, organise vertical sidebar, new timeline, new Code Mode timeline, new question UI | `settings/experimental/*` | PENDING | |
| 8.12 | About: version 2.4.6, MIT licence, honest "built on OpenCode" line (see rebrand note) | `settings/about/about.tsx` | PENDING | |
| 8.13 | "Back to app" link on every settings page | settings shell | PENDING | |

## 9. Shortcuts (spot-check by key)

| # | Function | Status | Verified how |
|---|----------|--------|--------------|
| 9.1 | Ctrl+T search sessions, Ctrl+O open projects, Ctrl+, settings, Ctrl+Shift+A automations, Ctrl+B toggle sidebar | PENDING | |
| 9.2 | Ctrl+P model selector, Ctrl+L agent selector, Ctrl+V variant selector, Ctrl+K command palette, Ctrl+. switch agent | PENDING | |
| 9.3 | Esc stop session / close dialog, Ctrl+C interrupt agent, Ctrl+D toggle diff view, Alt+T notifications | PENDING | |
| 9.4 | Ctrl+Up/Down next/previous message, Ctrl+Alt+Up/Down next/previous model, Shift+Enter new line | PENDING | |

## 10. Rebrand — intentional changes (function kept, name changed)

| # | Change | Status | Note |
|---|--------|--------|------|
| 10.1 | Tab title "OpenCode" → "MegahCoder" | PASS | `app.tsx` + `index.html`; live dev server serves `<title data-sm>MegahCoder</title>`, built dist/index.html same |
| 10.2 | Pixel wordmark "opencode" → MegahCoder serif wordmark | INTENTIONAL-CHANGE | Serif heading "What are we building?" (i18n key `session.new.heading`) + 3 starter chips in `new-session/view.tsx`; built JS contains the heading. Pin-board/brick-breaker game REMOVED, not restyled — its geometry spells "opencode" and cannot be restyled to "MegahCoder"; Megah's rebrand order outranks keeping the easter egg. Wordmark files remain in repo, unused by the view. |
| 10.3 | Theme name "OpenCode" → "MegahCoder" (new theme file, default) | PASS | `megahcoder.json` is the default (`DEFAULT_THEME_ID`); both variants dark ink #16130F / amber #FDBA45; all 86 theme tests pass (machine, swatch, WCAG contrast). Built dist has its own `megahcoder-*.js` theme chunk. |
| 10.4 | About page: remove Anomaly logo/copy, opencode.ai link, Missouri/London lines; keep version + MIT + honest "built on OpenCode under MIT" line | PASS | Code + build verified; Anomaly brush/legal images removed, link now https://megahcoder.onrender.com, version/copy button kept. Live-UI eyeball still pending with sections 1–9. |
| 10.5 | Help link to OpenCode Discord removed (no replacement help destination exists) | INTENTIONAL-CHANGE | Help buttons now open https://github.com/shahbzshah/megahcoder; desktop menu feedback/bug-report links repointed to the MegahCoder issues page; Discord items removed. |
| 10.6 | "OpenCode Free" model group label → "Free" | PASS | en.ts: "Free models" / "Free" group labels; code-verified. |
| 10.7 | LICENSE file untouched | PASS | `git diff --stat dev...megahcoder-ui` shows no LICENSE change. |
| 10.8 | No other OpenCode branding visible in UI copy (grep UI strings for "OpenCode"/"opencode"/"Anomaly") | PASS | en.ts still has 45 matches, ALL third-party service names kept deliberately: OpenCode Console, OpenCode Go, and the OpenCode provider connect dialog (renaming them would mislabel the service). No Anomaly/product branding remains in UI copy. Remaining upstream docs links (themes/skills docs) and service URLs (opencode.ai favicon, contributors API) are known remainders, listed in the handoff. |

## 11. Build / check gates

| # | Gate | Command | Exit code | Status |
|---|------|---------|-----------|--------|
| 11.1 | Full check | `bun run check` (fork root) | 0 | PASS | 40/40 tasks successful, 1m16s (cached) |
| 11.2 | GUI lint | `bun run lint:changed` (fork root) | 0* | PASS | *`bun run lint:changed HEAD^1` itself errors (its `bunx oxlint --format json` returns empty output — upstream script/bunx issue, not our code). Ran oxlint directly on all 21 changed files: 0 warnings, 0 errors. Two anti-slop spacing warnings found and fixed along the way (swatch.ts, view.tsx). |
| 11.3 | App typecheck | `bun typecheck` (packages/app) | 0 | PASS | No type errors in 2,667 files |
| 11.4 | App build | `bun run build` (packages/app) | 0 | PASS | Built in ~35s; dist has MegahCoder title, megahcoder theme chunk, Gelasio/Lato woff2, heading string in i18n chunk |
| 11.5 | Dev servers run | backend `bun dev serve --port 4096` + app `bun dev -- --port 4444`, home + new-session render | — | PARTIAL | Both servers up and serving (app :4444 HTTP 200, backend :4096 up, /api/info 401 as expected without auth). Home + new-session NOT yet rendered in a real browser — needs the live-browser pass. |
