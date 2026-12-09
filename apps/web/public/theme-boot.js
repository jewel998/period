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
    // The palette the app decided on today (it may follow her mood) wins over the chosen one, but only on the
    // day it was decided, so a stale mood colour is never painted on a new day.
    var theme = saved.theme;
    try {
      var applied = JSON.parse(localStorage.getItem("period:theme-applied") || "null");
      var now = new Date();
      var today =
        now.getFullYear() +
        "-" +
        String(now.getMonth() + 101).slice(1) +
        "-" +
        String(now.getDate() + 100).slice(1);
      if (applied && applied.date === today && applied.decision && applied.decision.themeId) {
        theme = applied.decision.themeId;
      }
    } catch {
      /* A damaged mirror falls back to the chosen palette. */
    }
    if (theme && theme !== "lavender") root.setAttribute("data-theme", theme);
    if (saved.lang) root.lang = saved.lang;
  } catch {
    /* Storage can be blocked; fall back to the defaults. */
  }
})();
