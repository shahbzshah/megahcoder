---
name: megahcoder-project-router
description: Always load first at the start of any Build-mode task, before any coding or planning: detect the project type from the files in the project root, then load exactly the skills that type needs. Also use when the user asks what kind of project this is, or when a build starts loading the wrong skills for the project.
---

# MegahCoder Project Router — Build mode starts here

Build mode always runs detect → load skills → build. Never start coding,
planning, or brainstorming before this router has run. Never guess the project
type from the user's words alone — check the files.

## 1. Detect the project type

Inspect the project root (and one level down where noted). The first match wins.
Check files with the read/glob tools; do not run a build or install to detect.

| # | Markers (files in the project) | Project type |
|---|--------------------------------|--------------|
| 1 | `AndroidManifest.xml`, or `build.gradle` / `build.gradle.kts` with `com.android.application`, or `app/src/main/` with `.kt` / `.java` | Android APK |
| 2 | `pubspec.yaml` | Flutter |
| 3 | `package.json` with `next` in dependencies | Next.js web app |
| 4 | `package.json` with `react` / `react-dom` (no `next`) | React web app |
| 5 | `package.json` (any other) | Web app (Node/JS) |
| 6 | `index.html` at root with no `package.json` | Static web app |
| 7 | `go.mod` | Go backend / API |
| 8 | `Cargo.toml` | Rust |
| 9 | `pyproject.toml`, `requirements.txt`, or `setup.py` | Python |
| 10 | `*.sln` or `*.csproj` | .NET |
| 11 | `composer.json` | PHP / Laravel |
| 12 | `Gemfile` | Ruby |
| 13 | `mix.exs` | Elixir |
| 14 | None of the above | Unknown / mixed — say so, load the generic set, and ask the user which type it is before building |

When two markers match (e.g. a repo with both `package.json` and `go.mod`),
name both and pick the one the user's request is about; if the request does
not say, ask in one line and wait.

## 2. Load the matching skills

Load each skill with the skill tool and read its SKILL.md before planning.
Do not start coding until the type's skills are loaded.

| Project type | Load these skills |
|--------------|-------------------|
| Next.js / React / static web app | `impeccable`, `superpowers`, `find-skills`, `mem`, `task-observer` |
| Android APK | `superpowers`, `find-skills`, `mem`, `task-observer` — plus `impeccable` ONLY for screens (UI work, layouts, polish) |
| Flutter | `superpowers`, `find-skills`, `mem`, `task-observer` — plus `impeccable` ONLY for screens |
| Go / Rust / Python / .NET / PHP / Ruby / Elixir backend or API | `superpowers`, `find-skills`, `mem` — no `impeccable` (no UI to polish) |
| Unknown / mixed | `superpowers`, `find-skills`, `mem` |

Skill notes:

- `superpowers` is the build workflow: brainstorming, planning, test-driven
  development, executing plans, systematic debugging, verification before
  completion. Follow it once loaded — do not improvise a different flow.
- `impeccable` is the design-quality skill: use it for screens and UI only,
  never for backend-only work. It ships a slop detector; run its checks on
  screens before calling UI done.
- `find-skills` is for finding a new skill when the task needs a capability
  no loaded skill covers: search before building a workaround by hand.
- `mem` is per-project memory in `<project>/memory/` (committed, not
  gitignored). Recall the relevant chapter at the start when one exists;
  save a chapter when the build lands something worth remembering.
- `task-observer` runs from the start of the session: it turns corrections,
  repeated workflows, and judgement calls into skill updates. It is invoked
  by the Build instruction, not by this router — do not re-invoke it here.

## 3. Then follow Superpowers

Once the type's skills are loaded:

1. If the request is unclear or underspecified, brainstorm first (superpowers
   brainstorming) — do not start building on a guess.
2. Write a plan (superpowers writing-plans) and build step by step
   (superpowers executing-plans), test-driven where the skill says so.
3. Test what was built, verify before saying done (superpowers
   verification-before-completion). A claim of "it works" needs evidence the
   build produced, not confidence.
4. If the build touches UI, run the impeccable checks on the changed screens
   before finishing.
5. Save the outcome to project memory (`mem`) when it is a decision, a
   deployment fact, or a gotcha the next session will need.
