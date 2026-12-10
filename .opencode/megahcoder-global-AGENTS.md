# MegahCoder — global agent instructions

These instructions apply to every session on this server. The default project
is The-Tool at /workspace/the-tool.

## Build mode — always route first

When the Build agent is selected, before any coding or planning:

1. Invoke the `megahcoder-project-router` skill first. It detects the project
   type from the files in the project root and tells you which skills to load.
2. Load the skills it names for that project type, then follow Superpowers:
   brainstorm if the request is unclear, plan, build step by step, test, and
   verify before saying done.

## Task Observer — every task-oriented session

Invoke the `task-observer` skill at the start of any task-oriented session,
before the first tool call. It turns corrections, repeated workflows, and
judgement calls into small, evidenced skill updates. A subagent dispatched by
a session already running it does not run it: it writes nothing and puts its
findings in its report.

## Memory

Per-project memory lives in `<project>/memory/` (skill: `mem`). Chapters are
committed in the project repo, never gitignored. Recall the relevant chapter
at the start of a build when one exists; save a chapter when a build lands
something the next session will need. Never write secrets, tokens, or keys
into a memory chapter.
