export default {
  "*.{ts,tsx,js,jsx,mjs,cjs}": ["oxlint --fix", "oxfmt"],
  "*.{json,jsonc,md,mdx,yml,yaml,css,html}": "oxfmt",
};
