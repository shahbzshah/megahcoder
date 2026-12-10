import { describe, expect } from "bun:test"
import { Effect, Types } from "effect"
import { Agent } from "@opencode/core/agent"
import { GodPlugin } from "@opencode/core/plugin/god"
import { Permission } from "@opencode/core/permission"
import { it } from "../lib/effect"
import { host } from "./host"

const god = Agent.ID.make("god")

/** Runs the god plugin against a stubbed agent editor, capturing the god agent. */
const run = Effect.fnUntraced(function* () {
  const defaults = Agent.Info.default(god)
  const godAgent: Types.DeepMutable<Agent.Info> = {
    ...defaults,
    permissions: [...defaults.permissions],
  }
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
  )
  return { godAgent }
})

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
})
