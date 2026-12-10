#!/bin/sh
set -e
# MegahCoder on Render: write provider config from env vars at boot,
# clone The-Tool fresh (ephemeral disk, no files survive a restart),
# then serve the forked MegahCoder web UI from source on Render's $PORT.
mkdir -p /root/.config/opencode
# Superpowers plugin (v7.0.2) as a local directory, NOT a git spec: the
# git-spec form ("superpowers@git+https://...#v7.0.2") resolved through
# Bun to the unrelated npm registry stub `superpowers@0.0.2` instead of
# the obra repo, and the plugin failed to load ("must export a default
# definition with an id and an effect or setup function"). A directory
# entry loads the repo's own index.js directly (see superpowers
# docs/README.opencode.md, directory form).
if [ ! -d /root/.config/opencode/superpowers/.git ]; then
  rm -rf /root/.config/opencode/superpowers
  git clone --depth 1 --branch v7.0.2 https://github.com/obra/superpowers.git /root/.config/opencode/superpowers || echo "Superpowers clone failed, plugin will be missing"
fi
# MegahAI is the default brain (his own router, OpenAI-compatible).
cat > /root/.config/opencode/opencode.json <<EOF
{
  "\$schema": "https://opencode.ai/config.json",
  "provider": {
    "megahai": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "MegahAI",
      "options": {
        "baseURL": "https://megahai.onrender.com/v1",
        "apiKey": "${MEGAHAI_API_KEY:-}"
      },
      "models": {
        "auto": { "name": "MegahAI auto" }
      }
    }
  },
  "model": "megahai/auto",
  "plugins": ["/root/.config/opencode/superpowers"],
  "mcp": {
    "servers": {
      "browser-use": {
        "type": "local",
        "command": ["/usr/local/bin/megahcoder-browser-use.sh"],
        "timeout": { "startup": 120000, "execution": 60000 }
      }
    }
  },
  "permission": {
    "edit": "ask",
    "bash": "ask",
    "external_directory": "deny"
  }
}
EOF
# Skills are baked into the fork (Render free has no persistent disk, so
# anything installed only at runtime vanishes on sleep/restart). Copy the
# MegahCoder skill set from the repo image into the global skills dir.
# .dockerignore no longer excludes .opencode, so these files are in /app.
mkdir -p /root/.config/opencode/skills /root/.config/opencode/command
for skill in find-skills impeccable task-observer mem megahcoder-project-router browser-use; do
  cp -r "/app/.opencode/skills/$skill" /root/.config/opencode/skills/ 2>/dev/null || echo "skill $skill missing from image, skipped"
done
cp /app/.opencode/command/impeccable.md /root/.config/opencode/command/ 2>/dev/null || echo "impeccable command missing from image, skipped"
# Build router + Task Observer wiring. There is no `instructions` field on
# the config agent schema (packages/schema/src/config/agent.ts), so the
# Build instruction cannot go in opencode.json — it lives in the global
# AGENTS.md, which the server loads for every session
# (packages/core/src/instruction-discovery.ts).
cp /app/.opencode/megahcoder-global-AGENTS.md /root/.config/opencode/AGENTS.md 2>/dev/null || echo "global AGENTS.md missing from image, skipped"
if [ -n "$NVIDIA_API_KEY" ]; then
  echo "NVIDIA key present, MegahAI stays the default model."
fi
if [ ! -d /workspace/the-tool/.git ]; then
  rm -rf /workspace/the-tool
  git clone --depth 1 https://github.com/shahbzshah/The-Tool.git /workspace/the-tool || echo "The-Tool clone failed, starting with an empty workspace"
fi
# Guarantee the directory exists before cd'ing into it: if the clone failed
# above, `cd /workspace/the-tool` would abort the script under `set -e`
# and the server would never start.
mkdir -p /workspace/the-tool
echo "MegahCoder starting on port ${PORT:-10000}, workspace /workspace/the-tool"
# Start the server with its working directory inside The-Tool, not inside
# this repo: the server takes its default project directory from
# process.cwd() (packages/server/src/location.ts), so launching it with
# 'bun run --cwd packages/cli' made the default project 'cli' at
# /app/packages/cli and a prompt for /workspace/the-tool resolved under
# the wrong project. The entrypoint is given by absolute path, so Bun
# still resolves its imports from /app; only the process working
# directory moves. --tsconfig-override is required: Bun discovers the
# tsconfig from the working directory, and without packages/cli's
# tsconfig (jsxImportSource @opentui/solid) the CLI fails to start with
# "Cannot find module 'react/jsx-dev-runtime'".
cd /workspace/the-tool
exec bun run --tsconfig-override /app/packages/cli/tsconfig.json /app/packages/cli/src/index.ts serve --hostname 0.0.0.0 --port "${PORT:-10000}"
