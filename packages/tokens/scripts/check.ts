import { loadThemes } from "../src/node/load-themes.ts";
import { checkTheme } from "../src/utils/validate.ts";

let failed = false;
for (const theme of loadThemes()) {
  const issues = checkTheme(theme);
  if (issues.length === 0) {
    console.log(`ok   ${theme.id} (solid step ${theme.solid})`);
  } else {
    failed = true;
    console.error(`FAIL ${theme.id}`);
    for (const issue of issues) console.error(`     ${issue}`);
  }
}
process.exit(failed ? 1 : 0);
