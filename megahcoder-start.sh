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
# God mode switches live in the global config and must survive the boot
# rewrite below: remember them first, merge them back after. Without this a
# toggle Megah flipped OFF would silently reset to ON on every restart.
GOD_SETTINGS=""
if [ -f /root/.config/opencode/opencode.json ]; then
  GOD_SETTINGS="$(bun -e 'const fs=require("fs");try{const c=JSON.parse(fs.readFileSync("/root/.config/opencode/opencode.json","utf8"));const g=c?.experimental?.god;if(g&&typeof g==="object")process.stdout.write(JSON.stringify(g));}catch(e){}' 2>/dev/null || true)"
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
if [ -n "$GOD_SETTINGS" ]; then
  GOD_SETTINGS="$GOD_SETTINGS" bun -e 'const fs=require("fs");const p="/root/.config/opencode/opencode.json";const c=JSON.parse(fs.readFileSync(p,"utf8"));c.experimental={...(c.experimental||{}),god:JSON.parse(process.env.GOD_SETTINGS)};fs.writeFileSync(p,JSON.stringify(c,null,2)+"\n");' || echo "god settings restore failed, defaults apply"
fi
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
# My Duka: same treatment as The-Tool, but only when Megah has supplied a
# GitHub token — the repo is his, and an anonymous clone of a private repo
# fails. The token goes via extraHeader so it never appears in a URL or a
# log line. Skips cleanly when the token is absent, and a failed clone
# (repo does not exist yet) is not fatal.
if [ ! -d /workspace/my-duka/.git ]; then
  if [ -n "$GITHUB_TOKEN" ]; then
    rm -rf /workspace/my-duka
    git -c http.extraHeader="AUTHORIZATION: Basic $(printf 'x-access-token:%s' "$GITHUB_TOKEN" | base64 -w0)" \
      clone --depth 1 https://github.com/shahbzshah/my-duka.git /workspace/my-duka \
      || echo "My Duka clone failed (repo may not exist yet), starting without it"
  else
    echo "GITHUB_TOKEN not set, skipping My Duka clone"
  fi
fi
mkdir -p /workspace/my-duka
# Litestream: replicate the session database to S3-compatible storage
# (Supabase) so sessions survive a Render restart. Same env vars as
# MegahAI, same bucket, megahcoder/ prefix so the two replicas never
# collide. When the vars are absent everything below is skipped and the
# server starts exactly as before — storage is never a boot blocker.
# A file:// URL is also accepted (local testing only): it needs no
# endpoint or keys.
OPENCODE_DATA_DIR="${XDG_DATA_HOME:-/root/.local/share}/opencode"
# The server names its session database from its build channel (see
# packages/cli/src/database-path.ts): running from source the channel is
# "local", so the file is opencode-local.db — NOT opencode.db (that name
# is only for release channels or OPENCODE_DISABLE_CHANNEL_DB). An
# existing database file wins over the default, so a restore never
# targets a name the server would not open.
if [ -n "$OPENCODE_DB" ]; then
  OPENCODE_DB_PATH="$OPENCODE_DATA_DIR/$OPENCODE_DB"
elif [ -f "$OPENCODE_DATA_DIR/opencode-local.db" ]; then
  OPENCODE_DB_PATH="$OPENCODE_DATA_DIR/opencode-local.db"
elif [ -f "$OPENCODE_DATA_DIR/opencode.db" ]; then
  OPENCODE_DB_PATH="$OPENCODE_DATA_DIR/opencode.db"
elif [ "$OPENCODE_DISABLE_CHANNEL_DB" = "1" ] || [ "$OPENCODE_DISABLE_CHANNEL_DB" = "true" ]; then
  OPENCODE_DB_PATH="$OPENCODE_DATA_DIR/opencode.db"
else
  OPENCODE_DB_PATH="$OPENCODE_DATA_DIR/opencode-local.db"
fi
OPENCODE_DB="$OPENCODE_DB_PATH"
LITESTREAM_CONFIG="/root/.config/opencode/litestream.yml"
if [ -n "$LITESTREAM_REPLICA_URL" ]; then
  case "$LITESTREAM_REPLICA_URL" in
    s3://*) REPLICA_TYPE="s3" ;;
    file://*) REPLICA_TYPE="file" ;;
    *) echo "Litestream: unsupported replica URL scheme; starting without replication" >&2; REPLICA_TYPE="" ;;
  esac
  if [ -n "$REPLICA_TYPE" ]; then
    if [ "$REPLICA_TYPE" = "s3" ] && { [ -z "$LITESTREAM_REPLICA_ENDPOINT" ] || [ -z "$LITESTREAM_ACCESS_KEY_ID" ] || [ -z "$LITESTREAM_SECRET_ACCESS_KEY" ]; }; then
      echo "Litestream: LITESTREAM_REPLICA_URL set but endpoint/keys missing; starting without replication" >&2
      REPLICA_TYPE=""
    fi
  fi
  if [ -n "$REPLICA_TYPE" ]; then
    mkdir -p "$(dirname "$OPENCODE_DB")" "$(dirname "$LITESTREAM_CONFIG")"
    if [ "$REPLICA_TYPE" = "s3" ]; then
      cat > "$LITESTREAM_CONFIG" <<EOF
dbs:
  - path: $OPENCODE_DB
    replicas:
      - type: s3
        url: $LITESTREAM_REPLICA_URL
        endpoint: $LITESTREAM_REPLICA_ENDPOINT
        region: ${LITESTREAM_REPLICA_REGION:-auto}
        access-key-id: $LITESTREAM_ACCESS_KEY_ID
        secret-access-key: $LITESTREAM_SECRET_ACCESS_KEY
EOF
    else
      cat > "$LITESTREAM_CONFIG" <<EOF
dbs:
  - path: $OPENCODE_DB
    replicas:
      - type: file
        path: ${LITESTREAM_REPLICA_URL#file://}
EOF
    fi
    chmod 600 "$LITESTREAM_CONFIG"
    # Restore BEFORE the server opens the DB, and only when this container
    # has no copy. A failed or absent replica is not fatal — start fresh.
    if [ ! -f "$OPENCODE_DB" ]; then
      echo "Litestream: no local session database, restoring from replica"
      if ! litestream restore -if-replica-exists -config "$LITESTREAM_CONFIG" "$OPENCODE_DB" 2>/dev/null; then
        echo "Litestream: restore found no replica or failed; starting with a fresh database" >&2
      fi
    fi
    # Replication starts 30s after boot in the background. Litestream's
    # first sync holds a read lock while it ships the startup burst, and
    # the server's own boot writes land in the same window — on MegahAI
    # that collision killed a deploy with "database is locked". The delay
    # is a plain sleep, not a probe (probes hung on Render in the MegahAI
    # setup). The subshell survives the exec below; it is best-effort and
    # its failure never stops the server.
    ( sleep 30; echo "Litestream: starting session database replication"; exec litestream replicate -config "$LITESTREAM_CONFIG" ) &
  fi
fi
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
