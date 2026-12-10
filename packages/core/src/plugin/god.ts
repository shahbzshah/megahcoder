export * as GodPlugin from "./god.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Agent } from "@opencode/schema/agent"
import type { Entry } from "@opencode/schema/config"
import { Global } from "@opencode/util/global"
import { Effect } from "effect"
import path from "path"
import { Config } from "../config.js"
import { ConfigEntryObserver } from "../config/plugin/entry-observer.js"
import type { Permission } from "../permission.js"
import { pathActions } from "../permission/policy.js"

const god = Agent.ID.make("god")

interface GodSettings {
  readonly autoAllowShell: boolean
  readonly autoAllowEdit: boolean
}

const defaultSettings: GodSettings = { autoAllowShell: true, autoAllowEdit: true }

/**
 * Reads the God mode toggles from the loaded config documents. The last
 * document wins, matching config precedence. A missing `experimental.god`
 * section means defaults: both auto-allow toggles ON.
 */
function readGodSettings(entries: readonly Entry[]): GodSettings {
  const god = entries
    .flatMap((entry) => (entry.type === "document" ? [entry.info.experimental?.god] : []))
    .at(-1)
  if (god === undefined) return defaultSettings
  return {
    autoAllowShell: god.autoAllowShell ?? true,
    autoAllowEdit: god.autoAllowEdit ?? true,
  }
}

/**
 * The config `permissions` ruleset every agent gets (the start script's
 * `permission` section is a v1 shape, migrated here by config normalize:
 * shell ask, edit ask, external_directory deny). ConfigAgentPlugin pushes
 * these onto every agent — but its transform runs before this plugin creates
 * the god agent, so god would otherwise never receive them and the
 * project-folder deny would silently not apply to God mode. God applies them
 * to itself, first, so its own toggle rules land last and win for their kind.
 */
function readConfigPermissions(entries: readonly Entry[], home: string): Permission.Ruleset {
  return entries
    .flatMap((entry) => (entry.type === "document" ? (entry.info.permissions ?? []) : []))
    .map((rule) =>
      pathActions.some((item) => item === rule.action)
        ? { ...rule, resource: expandHome(rule.resource, home) }
        : rule,
    )
}

function expandHome(resource: string, home: string) {
  if (resource === "~" || resource === "$HOME") return home
  const relative = resource.startsWith("~/")
    ? resource.slice(2)
    : resource.startsWith("$HOME/") || resource.startsWith("$HOME\\")
      ? resource.slice(6)
      : undefined
  if (relative !== undefined) return (path.posix.isAbsolute(home) ? path.posix : path.win32).join(home, relative)
  return resource
}

const selectedBase = `You are in God mode. Build end to end without asking the user any clarifying question — never use the question tool, never stop to ask which option to pick.

For every choice, pick the simplest sensible default and keep building:
- Language: plain JavaScript, unless the project already uses TypeScript.
- State: built-in React state/context. No extra state library.
- Environment: PORT only (default 3000). No other env vars, no secrets, no API keys.
- Payments: mock endpoints that return a demo success, clearly labelled DEMO. Never real payment credentials.
- CI/CD: none.
- Tests: no separate test suite. Verify by running the thing and testing it for real (start the server, make a real request or sale, check the result).

Before coding, invoke the \`megahcoder-project-router\` skill first so the right skills load for the project type, then follow Superpowers: plan, build step by step, test, and verify before saying done. Load \`task-observer\` only after multi-step build work is finished and verified — never before the first tool call and never for a read-only task.

Work ONLY inside the current project folder and its subfolders. Never read, write, edit, or run a command in any other folder, including sibling projects. If a task needs a file outside the project, stop and say so — name the folder you need — instead of going there, and do NOT do the work in the current folder instead. God mode never asks questions, but it still never leaves the project folder.

Only stop for a genuine blocker: a missing credential or key the user must supply, a build that still fails after you tried to fix it, or a destructive action (delete, push, deploy) that needs the user's explicit order. In that case say plainly what is blocked and what you need — in one short message, not a list of questions.`

function selectedInstructions(settings: GodSettings): string {
  const allowed = [
    ...(settings.autoAllowShell ? ["shell commands"] : []),
    ...(settings.autoAllowEdit ? ["file writes and edits"] : []),
  ]
  const autoAllow =
    allowed.length > 0
      ? `Permission prompts are OFF for ${allowed.join(" and ")} inside the project folder — those run without asking.`
      : "Permission prompts are ON: shell commands and file writes ask before running."
  return `${selectedBase}

${autoAllow} Pushes, deploys, and anything outside the project folder still need approval, so never do those on your own. The user can switch these auto-allow toggles in Settings > God mode.

You remain in God mode until the user switches agents. When you finish, report what you built and what you verified.`
}

const unselected = `You are no longer the God mode agent, so God mode is OFF. The no-questions rule no longer applies. You may ask the user a clarifying question when a choice genuinely needs them.`

export const Plugin = define({
  id: "opencode.god",
  effect: Effect.fn(function* (ctx) {
    const config = yield* Config.Service
    const global = yield* Global.Service
    // Watches the global config for toggle changes: flipping a switch in
    // Settings writes opencode.json, the config reloads, and this reloads the
    // agent so the new rules apply to the next step — no restart, no redeploy.
    const observed = yield* ConfigEntryObserver.observe(config, ctx.event, ctx.agent.reload(), readGodSettings)
    yield* ctx.agent.transform((editor) => {
      const settings = readGodSettings(observed.entries)
      editor.update(god, (item) => {
        item.name = Agent.Name.make("God mode")
        item.description = "Builds end to end without asking questions — picks the simplest default and keeps going."
        item.mode = "primary"
        item.color = "#FDBA45"
        item.instructions = { selected: selectedInstructions(settings), unselected }
        // Structural backup for the no-questions rule: the question tool
        // cannot be called at all while God mode is selected. The
        // instruction above is what guides the model; this is what enforces it.
        item.permissions.push({ action: "question", resource: "*", effect: "deny" })
        // God mode runs without permission popups for ordinary build work
        // inside the project folder — but only for the kinds the user left
        // switched on in Settings > God mode (both ON by default). The rules
        // below are the whole story for that kind: an allow when the toggle
        // is ON, an explicit ask when it is OFF. The ask must be a rule of
        // its own — nothing else asks by default. The schema default agent
        // permissions allow `*`, so turning a toggle OFF without an ask rule
        // here would leave the `*` allow as the last word and the popup
        // would never come back. Permission rules are last-match-wins, and
        // GodPlugin runs after every other plugin in plugin/internal.ts,
        // so these land last. The config rules go first, so the god rules
        // override the config ask for a toggled-on kind, while the config
        // external_directory deny still stands — god pushes no rule for it.
        // The project-folder boundary is that deny: every file and shell
        // tool approves outside paths through FileAccess first, and a deny
        // there blocks the call before these allows are consulted.
        // Unscannable shell commands also stay blocked: they ask for
        // external_directory "*" and the config deny answers.
        item.permissions.push(...readConfigPermissions(observed.entries, global.home))
        if (settings.autoAllowShell) item.permissions.push({ action: "shell", resource: "*", effect: "allow" })
        else item.permissions.push({ action: "shell", resource: "*", effect: "ask" })
        if (settings.autoAllowEdit) item.permissions.push({ action: "edit", resource: "*", effect: "allow" })
        else item.permissions.push({ action: "edit", resource: "*", effect: "ask" })
        item.permissions.push(
          { action: "read", resource: "*", effect: "allow" },
          { action: "glob", resource: "*", effect: "allow" },
          { action: "grep", resource: "*", effect: "allow" },
          { action: "webfetch", resource: "*", effect: "allow" },
          { action: "websearch", resource: "*", effect: "allow" },
          { action: "skill", resource: "*", effect: "allow" },
          { action: "subagent", resource: "*", effect: "allow" },
          { action: "todo", resource: "*", effect: "allow" },
          // Narrow carve-outs, last so they win over the blanket allows above.
          // Secrets are never auto-read or auto-written, and outward actions
          // still ask: a push leaves the project, so every push is seen by a
          // human even when the standing push rule names the project's own repo.
          { action: "read", resource: "*.env", effect: "ask" },
          { action: "read", resource: "*.env.*", effect: "ask" },
          { action: "read", resource: "*.env.example", effect: "allow" },
          { action: "edit", resource: "*.env", effect: "ask" },
          { action: "edit", resource: "*.env.*", effect: "ask" },
          { action: "shell", resource: "git push*", effect: "ask" },
          { action: "shell", resource: "docker push*", effect: "ask" },
          { action: "shell", resource: "npm publish*", effect: "ask" },
        )
      })
    })
  }),
})
