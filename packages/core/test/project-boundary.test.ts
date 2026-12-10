import { describe, expect } from "bun:test"
import path from "path"
import { Effect } from "effect"
import { FileAccess } from "@opencode/core/file-access"
import { Location } from "@opencode/core/location"
import { Permission } from "@opencode/core/permission"
import { Session } from "@opencode/core/session"
import { Tool } from "@opencode/core/tool"
import { AbsolutePath } from "@opencode/core/schema"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { LayerNode } from "@opencode/util/effect/layer-node"
import { tempLocationLayer } from "./fixture/location"
import { it } from "./lib/effect"
import { permissionLayer } from "./lib/permission"
import { toolIdentity } from "./lib/tool"

const invocation = {
  ...toolIdentity,
  sessionID: Session.ID.make("ses_project_boundary"),
  id: Tool.CallID.make("call-boundary"),
}

/** The exact permission rules megahcoder-start.sh writes into opencode.json on Render. */
const renderRules: Permission.Ruleset = [
  { action: "edit", resource: "*", effect: "ask" },
  { action: "shell", resource: "*", effect: "ask" },
  { action: "external_directory", resource: "*", effect: "deny" },
]

function provide(requests: Permission.AssertInput[], denied?: string) {
  return Effect.provide(
    AppNodeBuilder.build(LayerNode.group([FileAccess.node, Location.node]), [
      Location.node.replace(tempLocationLayer),
      Permission.node.replace(
        permissionLayer({
          assert: (input) =>
            Effect.gen(function* () {
              requests.push(input)
              if (input.action === denied)
                yield* new Permission.BlockedError({
                  rules: [],
                  permission: input.action,
                  resources: input.resources,
                })
            }),
        }),
      ),
    ]),
  )
}

describe("project folder boundary", () => {
  it.live("marks a sibling project folder as external, not internal", () => {
    const requests: Permission.AssertInput[] = []
    return Effect.gen(function* () {
      const access = yield* FileAccess.Service
      const location = yield* Location.Service
      const sibling = yield* access.resolve({ path: path.join(path.dirname(location.directory), "sibling"), kind: "directory" })
      expect(sibling.externalDirectory).toBeDefined()
      expect(sibling.absolute).toBe(AbsolutePath.make(path.join(path.dirname(location.directory), "sibling")))

      const inside = yield* access.resolve({ path: "src/index.ts", kind: "file" })
      expect(inside.externalDirectory).toBeUndefined()
      expect(inside.absolute).toBe(AbsolutePath.make(path.join(location.directory, "src/index.ts")))
    }).pipe(provide(requests))
  })

  it.live("the Render ruleset denies a sibling folder and allows inside the project", () => {
    return Effect.gen(function* () {
      const access = yield* FileAccess.Service
      const location = yield* Location.Service
      const sibling = yield* access.resolve({ path: path.join(path.dirname(location.directory), "sibling"), kind: "directory" })
      const inside = yield* access.resolve({ path: "src/index.ts", kind: "file" })

      expect(Permission.evaluate("external_directory", sibling.resource, renderRules).effect).toBe("deny")
      expect(Permission.evaluate("edit", inside.resource, renderRules).effect).toBe("ask")
      // No rule names "read", so evaluating the config ruleset alone settles
      // to "ask" (the safe default for an unmatched action). In a live
      // session the agent's own default permissions allow reads; the config
      // ruleset only adds the ask/deny above, it never grants anything.
      expect(Permission.evaluate("read", inside.resource, renderRules).effect).toBe("ask")
    }).pipe(provide([]))
  })

  it.live("a read outside the project folder is blocked, never silently served", () => {
    const requests: Permission.AssertInput[] = []
    return Effect.gen(function* () {
      const access = yield* FileAccess.Service
      const error = yield* access.authorizeRead("../sibling/secret.txt", invocation).pipe(Effect.flip)
      expect(error).toBeInstanceOf(Permission.BlockedError)
      expect(requests.map((request) => request.action)).toEqual(["external_directory"])
    }).pipe(provide(requests, "external_directory"))
  })
})
