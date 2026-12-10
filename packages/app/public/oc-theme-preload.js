;(function () {
  var key = "opencode-theme-id"
  var themeId = localStorage.getItem(key) || "megahcoder"

  var scheme = localStorage.getItem("opencode-color-scheme") || "system"
  var isDark = scheme === "dark" || (scheme === "system" && matchMedia("(prefers-color-scheme: dark)").matches)
  var mode = isDark ? "dark" : "light"

  // A custom theme's cached background, so the page keeps its colour until the bundle applies the theme.
  var cachedBg = themeId === "megahcoder" ? null : localStorage.getItem("opencode-theme-bg-" + mode)
  // MegahCoder is dark in both modes (ink #16130F), so the pre-load background is the same either way.
  var bg = cachedBg || "#16130F"

  document.documentElement.dataset.theme = themeId
  document.documentElement.dataset.colorScheme = mode
  document.documentElement.style.backgroundColor = bg

  // Update theme-color meta tag to match app color scheme
  var metas = document.querySelectorAll("meta[name='theme-color']")
  if (metas.length > 0) metas[0].setAttribute("content", bg)

  if (themeId === "megahcoder") return

  var css = localStorage.getItem("opencode-theme-css-" + mode)
  if (css) {
    var style = document.createElement("style")
    style.id = "oc-theme-preload"
    style.textContent =
      ":root{color-scheme:" +
      mode +
      ";--text-mix-blend-mode:" +
      (isDark ? "plus-lighter" : "multiply") +
      ";" +
      css +
      "}"
    document.head.appendChild(style)
  }
})()
