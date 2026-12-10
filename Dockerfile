# MegahCoder on Render — run the fork from source with Bun.
#
# Do NOT use packages/cli/Dockerfile: it expects a prebuilt pack binary in
# dist/cli-linux-*-musl/bin/opencode, and building that pack binary
# (Rust + Bun) on Render free is too heavy. Instead the web app is built
# from source (bun run build in packages/app, ~35s) and the server runs
# from source too, which serves packages/app/dist from disk in local mode.
FROM oven/bun:1.4.4

# Tools the agent needs to work on The-Tool: git, node/npm, python, bash
RUN apt-get update && apt-get install -y --no-install-recommends \
    git nodejs npm python3 bash curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . .
RUN bun install
RUN bun run --cwd packages/app build

COPY megahcoder-start.sh /usr/local/bin/megahcoder-start.sh
RUN chmod +x /usr/local/bin/megahcoder-start.sh

WORKDIR /workspace
# ENTRYPOINT, not CMD: the official image's ENTRYPOINT ["opencode"] turned
# a CMD into an argument to opencode and failed with
# "No directory or command named /usr/local/bin/start.sh".
ENTRYPOINT ["/usr/local/bin/megahcoder-start.sh"]
