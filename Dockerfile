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
    git nodejs npm python3 python3-venv bash curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Browser Use (free, local): the agent's own browser hands, as an MCP
# server the server can use with no desktop attached and no cloud key.
# A venv keeps pip off the system Python (Debian refuses to uninstall
# distro-owned packages such as typing-extensions, which a bare
# `pip install browser-use` trips over). browser-use is pinned exactly
# (its docs say never `>=`: releases move fast and break APIs).
# `playwright install chromium --with-deps` pre-installs the headless
# Chromium the MCP server would otherwise download on its first call,
# plus the system libraries Chromium needs; `browser-use install` alone
# cannot do it here because it shells out to `uvx`, which is not installed.
RUN python3 -m venv /opt/browser-use \
  && /opt/browser-use/bin/pip install --no-cache-dir "browser-use==1.0.9" "playwright" \
  && (/opt/browser-use/bin/python -m playwright install chromium --with-deps \
    || echo "Chromium pre-install failed; the MCP server installs it on first use instead") \
  && rm -rf /root/.cache/pip

WORKDIR /app
COPY . .
RUN bun install
RUN bun run --cwd packages/app build

COPY megahcoder-start.sh /usr/local/bin/megahcoder-start.sh
RUN chmod +x /usr/local/bin/megahcoder-start.sh
COPY megahcoder-browser-use.sh /usr/local/bin/megahcoder-browser-use.sh
RUN chmod +x /usr/local/bin/megahcoder-browser-use.sh

WORKDIR /workspace
# ENTRYPOINT, not CMD: the official image's ENTRYPOINT ["opencode"] turned
# a CMD into an argument to opencode and failed with
# "No directory or command named /usr/local/bin/start.sh".
ENTRYPOINT ["/usr/local/bin/megahcoder-start.sh"]
