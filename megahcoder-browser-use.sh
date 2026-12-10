#!/bin/sh
# MegahCoder browser-use MCP server launcher.
#
# browser_exec runs agent-written Python inside this process, with access to
# its environment and files (browser-use docs say so plainly). The keys below
# must never be visible to that process, so strip them before starting it.
# The browser itself needs no key: local headless Chromium, MegahAI is the
# agent's brain, not browser-use's. Unsetting them here changes nothing for
# the browser; it only keeps secrets out of agent-written code.
set -e
unset MEGAHAI_API_KEY
unset OPENCODE_PASSWORD
unset NVIDIA_API_KEY
unset BROWSER_USE_API_KEY
# Pin the browser binary to the Playwright Chromium baked into the image
# (/root/.cache/ms-playwright). Without this, browser-use prefers any
# `chromium`/`google-chrome` on PATH — including a broken one: in testing,
# an Ubuntu `chromium-browser` snap stub was picked first and every call
# failed, even though a working Chromium sat in the Playwright cache.
# BH_CHROME_PATH is checked before installed browsers (browser-use
# local.py). If the cache is missing (pre-install failed), leave it unset
# and let browser-use discover or install a browser itself.
for candidate in /root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome; do
  if [ -x "$candidate" ]; then
    BH_CHROME_PATH="$candidate"
  fi
done
if [ -n "${BH_CHROME_PATH:-}" ]; then
  export BH_CHROME_PATH
fi
exec /opt/browser-use/bin/browser-use --cli-mcp
