// Runs before first paint. Reads the saved preferences and sets the attributes that the theme CSS
// and font stacks key off. Keep it dependency-free and tiny.
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem("period:theme") || "{}");
    var root = document.documentElement;
    var dark =
      saved.mode === "dark" ||
      (saved.mode !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (dark) root.classList.add("dark-mode");
    if (saved.theme) root.setAttribute("data-theme", saved.theme);
    if (saved.lang) root.lang = saved.lang;
  } catch {
    /* Storage can be blocked; fall back to the defaults. */
  }
})();
