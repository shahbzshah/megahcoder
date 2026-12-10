import { describe, expect } from "bun:test"
import { Effect, Stream, Types } from "effect"
import { Agent } from "@opencode/core/agent"
import { Config } from "@opencode/core/config"
import { GodPlugin } from "@opencode/core/plugin/god"
import { Permission } from "@opencode/core/permission"
import { Document, Info } from "@opencode/schema/config"
import { Global } from "@opencode/util/global"
import { it } from "../lib/effect"
import { host } from "./host"

const god = Agent.ID.make("god")

interface GodSettings {
  readonly autoAllowShell?: boolean
  readonly autoAllowEdit?: boolean
}

/** Runs the god plugin against a stubbed agent editor, capturing the god agent. */
const run = (godSettings?: GodSettings) =>
  Effect.gen(function* () {
    const defaults = Agent.Info.default(god)
    const godAgent: Types.DeepMutable<Agent.Info> = {
      ...defaults,
      permissions: [...defaults.permissions],
    }
    const config = Config.Service.of({
      entries: () =>
        Effect.succeed([
          new Document({
            type: "document",
            info: new Info({
              // The config `permissions` ruleset every agent gets (what the
              // start script's v1 `permission` section migrates to).
              permissions: [
                { action: "shell", resource: "*", effect: "ask" },
                { action: "edit", resource: "*", effect: "ask" },
                { action: "external_directory", resource: "*", effect: "deny" },
              ],
              experimental: godSettings === undefined ? undefined : { god: godSettings },
            }),
          }),
        ]),
      changes: () => Stream.empty,
    })
    yield* GodPlugin.Plugin.effect(
      host({
        agent: {
          get: () => Effect.die("unused agent.get"),
          list: () => Effect.die("unused agent.list"),
          reload: () => Effect.die("unused agent.reload"),
          transform: (callback) => {
            callback({
              list: () => [godAgent],
              get: (id) => (id === god ? godAgent : undefined),
              default: () => {},
              update: (id, update) => {
                if (id === god) update(godAgent)
              },
              remove: () => {},
            })
            return Effect.succeed({ dispose: Effect.void })
          },
        },
      }),
    ).pipe(
      Effect.provideService(Config.Service, config),
      Effect.provideService(Global.Service, Global.Service.of({ ...Global.make(), home: "/home/test" })),
    )
    return { godAgent }
  })

/**
 * The god agent's own permissions are the effective rules: the schema
 * defaults, then the config `permissions` ruleset the plugin applies to
 * itself (ConfigAgentPlugin runs before god exists, so god would otherwise
 * never receive them), then the god plugin's own toggle and carve-out rules.
 */
function effectiveRules(godAgent: Agent.Info) {
  return godAgent.permissions
}

describe("god plugin instructions", () => {
  it.effect("gives the god agent its own enter and leave texts without replacing its prompt", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run()
      expect(godAgent.name).toBe(Agent.Name.make("God mode"))
      expect(godAgent.mode).toBe("primary")
      expect(godAgent.description).toContain("without asking questions")
      expect(godAgent.system).toBeUndefined()
      const instructions = godAgent.instructions
      if (typeof instructions !== "object") return yield* Effect.die("expected selected and unselected instructions")
      expect(instructions.selected).toContain("You are in God mode")
      expect(instructions.selected).toContain("without asking the user any clarifying question")
      expect(instructions.selected).toContain("plain JavaScript")
      expect(instructions.selected).toContain("mock endpoints")
      expect(instructions.selected).toContain("Only stop for a genuine blocker")
      expect(instructions.selected).toContain("Work ONLY inside the current project folder")
      expect(instructions.unselected).toContain("God mode is OFF")
    }),
  )
})

describe("god plugin permissions", () => {
  it.effect("denies the question tool while God mode is selected", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run()
      expect(Permission.evaluate("question", "*", godAgent.permissions).effect).toBe("deny")
    }),
  )

  it.effect("keeps the default read and edit permissions", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run()
      expect(Permission.evaluate("read", "/workspace/source.ts", godAgent.permissions).effect).toBe("allow")
      expect(Permission.evaluate("edit", "/workspace/source.ts", godAgent.permissions).effect).toBe("allow")
    }),
  )

  it.effect("auto-allows build tools without a prompt, even with the config ask rules applied", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run()
      // Production order is load-bearing and must stay this way: the agent
      // defaults, then the config permission rules (shell: ask, edit: ask,
      // external_directory: deny) that ConfigAgentPlugin appends to every
      // agent, then the god plugin's rules. GodPlugin runs after
      // ConfigAgentPlugin precisely so its allows are last and win.
      const effective = effectiveRules(godAgent)
      expect(Permission.evaluate("shell", "npm run build", effective).effect).toBe("allow")
      expect(Permission.evaluate("shell", "npm install", effective).effect).toBe("allow")
      expect(Permission.evaluate("shell", "node server.js", effective).effect).toBe("allow")
      expect(Permission.evaluate("edit", "/workspace/my-duka/client/src/App.jsx", effective).effect).toBe("allow")
      expect(Permission.evaluate("read", "/workspace/my-duka/package.json", effective).effect).toBe("allow")
      expect(Permission.evaluate("glob", "src/**/*.jsx", effective).effect).toBe("allow")
      expect(Permission.evaluate("grep", "TODO", effective).effect).toBe("allow")
    }),
  )

  it.effect("still asks for secrets and outward actions, and still denies outside the project", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run()
      const effective = effectiveRules(godAgent)
      expect(Permission.evaluate("read", "/workspace/my-duka/.env", effective).effect).toBe("ask")
      expect(Permission.evaluate("edit", "/workspace/my-duka/.env", effective).effect).toBe("ask")
      expect(Permission.evaluate("read", "/workspace/my-duka/.env.example", effective).effect).toBe("allow")
      expect(Permission.evaluate("shell", "git push origin main", effective).effect).toBe("ask")
      expect(Permission.evaluate("shell", "git status", effective).effect).toBe("allow")
      expect(Permission.evaluate("shell", "docker push registry/app:latest", effective).effect).toBe("ask")
      expect(Permission.evaluate("shell", "npm publish", effective).effect).toBe("ask")
      expect(Permission.evaluate("external_directory", "/workspace/the-tool", effective).effect).toBe("deny")
      expect(Permission.evaluate("external_directory", "*", effective).effect).toBe("deny")
    }),
  )

  it.effect("defaults both toggles ON when no god section is configured", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run()
      const effective = effectiveRules(godAgent)
      expect(Permission.evaluate("shell", "npm run build", effective).effect).toBe("allow")
      expect(Permission.evaluate("edit", "/workspace/my-duka/client/src/App.jsx", effective).effect).toBe("allow")
      const instructions = godAgent.instructions
      if (typeof instructions !== "object") return yield* Effect.die("expected selected and unselected instructions")
      expect(instructions.selected).toContain("Permission prompts are OFF for shell commands and file writes and edits")
    }),
  )

  it.effect("asks for shell commands again when autoAllowShell is OFF, edits stay auto-allowed", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run({ autoAllowShell: false })
      const effective = effectiveRules(godAgent)
      expect(Permission.evaluate("shell", "npm run build", effective).effect).toBe("ask")
      expect(Permission.evaluate("shell", "npm install", effective).effect).toBe("ask")
      expect(Permission.evaluate("edit", "/workspace/my-duka/client/src/App.jsx", effective).effect).toBe("allow")
      expect(Permission.evaluate("external_directory", "/workspace/the-tool", effective).effect).toBe("deny")
      const instructions = godAgent.instructions
      if (typeof instructions !== "object") return yield* Effect.die("expected selected and unselected instructions")
      expect(instructions.selected).toContain("Permission prompts are OFF for file writes and edits")
      expect(instructions.selected).not.toContain("OFF for shell commands and file writes and edits")
    }),
  )

  it.effect("asks for file writes again when autoAllowEdit is OFF, shell stays auto-allowed", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run({ autoAllowEdit: false })
      const effective = effectiveRules(godAgent)
      expect(Permission.evaluate("edit", "/workspace/my-duka/client/src/App.jsx", effective).effect).toBe("ask")
      expect(Permission.evaluate("shell", "npm run build", effective).effect).toBe("allow")
      expect(Permission.evaluate("external_directory", "/workspace/the-tool", effective).effect).toBe("deny")
      const instructions = godAgent.instructions
      if (typeof instructions !== "object") return yield* Effect.die("expected selected and unselected instructions")
      expect(instructions.selected).toContain("Permission prompts are OFF for shell commands")
    }),
  )

  it.effect("asks for both again when both toggles are OFF, and still denies outside the project", () =>
    Effect.gen(function* () {
      const { godAgent } = yield* run({ autoAllowShell: false, autoAllowEdit: false })
      const effective = effectiveRules(godAgent)
      expect(Permission.evaluate("shell", "npm run build", effective).effect).toBe("ask")
      expect(Permission.evaluate("edit", "/workspace/my-duka/client/src/App.jsx", effective).effect).toBe("ask")
      expect(Permission.evaluate("external_directory", "/workspace/the-tool", effective).effect).toBe("deny")
      expect(Permission.evaluate("external_directory", "*", effective).effect).toBe("deny")
      const instructions = godAgent.instructions
      if (typeof instructions !== "object") return yield* Effect.die("expected selected and unselected instructions")
      expect(instructions.selected).toContain("Permission prompts are ON: shell commands and file writes ask before running.")
    }),
  )
})
