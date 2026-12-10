#!/bin/sh
set -e
# MegahCoder on Render: write provider config from env vars at boot,
# clone The-Tool fresh (ephemeral disk, no files survive a restart),
# then serve the forked MegahCoder web UI from source on Render's $PORT.
mkdir -p /root/.config/opencode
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
  "permission": {
    "edit": "ask",
    "bash": "ask",
    "external_directory": "deny"
  }
}
EOF
if [ -n "$NVIDIA_API_KEY" ]; then
  echo "NVIDIA key present, MegahAI stays the default model."
fi
if [ ! -d /workspace/the-tool/.git ]; then
  rm -rf /workspace/the-tool
  git clone --depth 1 https://github.com/shahbzshah/The-Tool.git /workspace/the-tool || echo "The-Tool clone failed, starting with an empty workspace"
fi
echo "MegahCoder starting on port ${PORT:-10000}, workspace /workspace/the-tool"
cd /app
exec bun run --cwd packages/cli src/index.ts serve --hostname 0.0.0.0 --port "${PORT:-10000}"
