// Conventional commits with a fixed scope list (package names plus a few repo-level scopes).
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-empty": [2, "never"],
    "scope-enum": [
      2,
      "always",
      [
        "repo",
        "ci",
        "deps",
        "docs",
        "web",
        "storybook",
        "components",
        "ui",
        "tokens",
        "i18n",
        "core",
        "data",
        "firebase",
        "rules",
      ],
    ],
  },
};
