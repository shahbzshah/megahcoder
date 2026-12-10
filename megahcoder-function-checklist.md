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
| 10.1 | Tab title "OpenCode" → "MegahCoder" | PENDING | `app.tsx` |
| 10.2 | Pixel wordmark "opencode" → MegahCoder serif wordmark | PENDING | `new-session/wordmark.tsx` + css; wordmark machine/pin-sound: keep interaction, restyle |
| 10.3 | Theme name "OpenCode" → "MegahCoder" (new theme file, default) | PENDING | `packages/ui/src/theme/themes/megahcoder.json` |
| 10.4 | About page: remove Anomaly logo/copy, opencode.ai link, Missouri/London lines; keep version + MIT + honest "built on OpenCode under MIT" line | PENDING | `settings/about/about.tsx` |
| 10.5 | Help link to OpenCode Discord removed (no replacement help destination exists) | PENDING | `home/projects/controller.tsx`, `shell/commands/desktop-menu.ts` — INTENTIONAL, Megah's rebrand order |
| 10.6 | "OpenCode Free" model group label → "Free" | PENDING | model picker / settings models |
| 10.7 | LICENSE file untouched | PENDING | verify `git diff --stat` shows no LICENSE change |
| 10.8 | No other OpenCode branding visible in UI copy (grep UI strings for "OpenCode"/"opencode"/"Anomaly") | PENDING | grep after build |

## 11. Build / check gates

| # | Gate | Command | Exit code | Status |
|---|------|---------|-----------|--------|
| 11.1 | Full check | `bun run check` (fork root) | 0 | PASS — 2026-12-10, 40/40 tasks, after layout pass |
| 11.2 | GUI lint | `bun run lint:changed` (fork root) | script fails, see note | PASS (via direct oxlint) — `lint:changed` itself exits 1 in this sandbox because `bunx` is not on PATH (script bug, not a lint finding); direct `./node_modules/.bin/oxlint` on all 20 changed layout files: 0 warnings, 0 errors |
| 11.3 | App typecheck | `bun typecheck` (packages/app) | 0 | PASS — 2026-12-10, no errors in 2,666 files |
| 11.4 | App build | `bun run build` (packages/app) | 0 | PASS — 2026-12-10 |
| 11.5 | Dev servers run | backend `bun dev serve --port 4096` + app `bun dev -- --port 4444`, home + new-session render | 200 / 200 | PASS — 2026-12-10: backend 127.0.0.1:4096 returns 200, app 4444 returns 200; served modules contain the new layout markers (rail wordmark "MegahCoder", `home.greeting.evening`, `date:today`, workbench.css rail rules) |
| 11.6 | Unit tests | `bun run test:unit` (packages/app) + `bun test src` (packages/ui) | 0 | PASS — 2026-12-10: app 3,250 pass / 0 fail (3,247 + 3 isolated), ui 697 pass / 0 fail |

## 12. Stitch layout pass (2026-12-10) — what changed, code-verified only

The layout edits below are verified by check/typecheck/build/tests and by the
served-module markers above — NOT by hand in a live browser. Every interactive
item in sections 1–10 stays PENDING until the parent runs the live-browser check.

| # | Change | Where | Status |
|---|--------|-------|--------|
| 12.1 | Desktop shell is the 260px workbench rail, edge-to-edge (no floating-card insets on web); rail is `#110E0A` with a 1px warm right border | `shell/shell.tsx`, `shell/workbench.css`, `shell/state/layout.tsx` | CODE — defaults 240→260, stored widths migrate |
| 12.2 | Rail wordmark: amber dot + serif "MegahCoder"; Automations + Settings anchored at the bottom of the rail, Search + New session at the top | `shell/titlebar/titlebar.tsx` | CODE |
| 12.3 | Default layout is now Side tabs + Customize organize (was Top tabs + List); stored old defaults migrate | `settings/model.tsx` (+ tests) | CODE — 41 settings tests pass |
| 12.4 | Rail sessions group Today / Earlier (new "Date" grouping, default); Project/Server groupings still in the View menu | `shell/titlebar/sidebar-view.ts`, `sidebar-customized.tsx` (+ tests) | CODE — sidebar-view tests pass, incl. new date test |
| 12.5 | Home: flat panel, serif time-of-day greeting ("Good evening, Megah"), session rows show relative time | `home/route.tsx`, `home/sessions/view.tsx` | CODE — greeting keys `home.greeting.*` added |
| 12.6 | New session: flat panel, heading centred, composer dock pinned at bottom with project/path bar under it | `new-session/view.tsx`, `new-session/layout.ts` (768px) | CODE |
| 12.7 | Active session: flat panel, timeline max-width 820px, user message is a full-width cream panel with dark text, composer 6px radius, inspector meets timeline with a 1px border | `session/session-frame.tsx`, `session/screen.tsx`, `session-ui/.../message-part.css`, `composer/editor/editor.tsx` | CODE |
| 12.8 | Settings: flat screen, 260px rail, 672px content, serif 34px section titles | `settings/settings.css` | CODE |
| 12.9 | Automations: flat panel, serif 20px title | `automations/route.tsx`, `automations/view.tsx` | CODE |
| 12.10 | Sign-in: serif MegahCoder wordmark (amber dot), 448px centred column, serif title | `servers/connect/screen.tsx`, `screen.css` | CODE — pixel Wordmark removed from this screen |
| 12.11 | Dialogs: 6px radius, 1px warm border (was 12px + overlay shadow); search palette keeps the `large` preset (680px) — no 576px preset exists | `packages/ui/.../dialog/dialog.css` | CODE — palette-width CSS override removed: it trips the `dialog-size` lint rule |
| 12.12 | Render start script: server starts with cwd `/workspace/the-tool`, default project is the-tool (was `/app/packages/cli`) | `megahcoder-start.sh` (commit `fc9c784758`) | CODE + LIVE-LOGIC — verified against a real server in the sandbox: new form lists the-tool, old form lists packages/cli |

Known deviations from the Stitch spec (report honestly, do not hide):
- Mobile breakpoint stays 767px (the app's `mobile()`), not the Stitch 1024px: between 768–1023px the rail still docks instead of becoming a bottom sheet. The mobile drawer + bottom titlebar already exist below 767px.
- The right inspector stays closed by default; Stitch shows it open on the desktop active-session screen. It opens from the session header / review toggle.
- The rail has no separate "Projects" list apart from the session groups: with Date grouping, each row carries its project avatar instead. Project grouping is one click away in the rail View menu.
- Search palette is 680px (Dialog `large` preset), Stitch says 576px — no preset exists and the lint rule forbids sizing the container directly.

## 13. Skills + Build router (2026-12-10, verified in sandbox — live model behaviour still PENDING)

Five skills baked into the fork at `.opencode/skills/` (git-tracked, in the image via
`.dockerignore` no longer excluding `.opencode`); the start script copies them to
`/root/.config/opencode/skills/` at boot so they survive Render restarts.

| # | Skill | Source | Installed as | Status |
|---|-------|--------|--------------|--------|
| 13.1 | find-skills | vercel-labs/skills | `.opencode/skills/find-skills/SKILL.md` (1 file, verbatim) | LIVE-API — appears in `GET /api/skill` |
| 13.2 | impeccable | pbakaus/impeccable v4.13.1 | `.opencode/skills/impeccable/` (63 files incl. `scripts/impeccable` launcher, exec bit kept) + `.opencode/command/impeccable.md` (routes to the skill, agent: build) | LIVE-API — appears in `GET /api/skill` |
| 13.3 | task-observer | rebelytics/one-skill-to-rule-them-all v3.14.0 | `.opencode/skills/task-observer/` (25 files: SKILL.md + references/ + scripts/, verbatim) | LIVE-API — appears in `GET /api/skill` |
| 13.4 | mem (Claude Memory, adapted) | wjb127/claude-mem | `.opencode/skills/mem/SKILL.md` (adapted: OpenCode paths, memory/ COMMITTED not gitignored, Stop hook dropped — OpenCode has no Stop hook, hook scripts not copied, no secrets in chapters) | LIVE-API — appears in `GET /api/skill` |
| 13.5 | megahcoder-project-router (new) | written for this fork | `.opencode/skills/megahcoder-project-router/SKILL.md` — detectors: AndroidManifest/build.gradle/Kotlin = Android APK; pubspec.yaml = Flutter; package.json+next = Next.js; package.json+react = React; package.json = web; index.html = static web; go.mod = Go; Cargo.toml = Rust; pyproject/requirements = Python; *.sln/csproj = .NET; composer.json = PHP/Laravel; Gemfile = Ruby; mix.exs = Elixir. Skill sets: web = Impeccable+Superpowers+Find Skills+mem+Task Observer; Android/Flutter = Superpowers+Find Skills+mem+Task Observer, Impeccable screens-only; backend/API = Superpowers+Find Skills+mem, no Impeccable. | LIVE-API — appears in `GET /api/skill` |
| 13.6 | superpowers v7.0.2 | obra/superpowers | NOT a skills-dir copy: plugin via `megahcoder-start.sh` — boot-clones `--branch v7.0.2` to `/root/.config/opencode/superpowers` and `opencode.json` points `"plugins"` at that directory. Git-spec form FAILED live (resolved through Bun to the unrelated npm stub `superpowers@0.0.2`, plugin state `failed`, "must export a default definition...") — directory form verified ACTIVE. | LIVE-API — `GET /api/plugin` shows `superpowers` active; all 15 skills (brainstorming, writing-plans, executing-plans, test-driven-development, systematic-debugging, verification-before-completion, ...) in `GET /api/skill` |
| 13.7 | Build wiring | — | No `instructions` field exists on the config agent schema (`packages/schema/src/config/agent.ts`), so `agent.build.instructions` in opencode.json would be silently dropped — verified in code. The router instruction + Task Observer activation live in the global AGENTS.md instead: canonical file `.opencode/megahcoder-global-AGENTS.md`, copied by the start script to `/root/.config/opencode/AGENTS.md` (loaded every session per `packages/core/src/instruction-discovery.ts`). | FILE-VERIFIED — AGENTS.md at boot contains the router + task-observer lines; live model behaviour (Build actually invoking the router) still PENDING |
| 13.8 | MegahAI provider + project root (re-verified on the skills boot) | — | opencode.json at boot: provider `megahai` (baseURL megahai.onrender.com/v1), model `megahai/auto`; server cwd `/workspace/the-tool`. | LIVE-API — `GET /api/model` lists `('megahai', 'auto')`; `GET /api/fs/list` (no path) returns `directory: /workspace/the-tool` with the marker file |

Live checks still PENDING (parent, after Render deploy): Build-mode test on two project
types (web app + Android APK) showing different skills loaded; a read-only prompt listing
files in /workspace/the-tool; one small real edit on a copy; "Tell me about your superpowers"
in a session.
