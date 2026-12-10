# WebMCP

🟡 built and tried in Chrome 158 with the experimental flag. Not yet tried with a real assistant, or with Chrome's origin trial.

WebMCP lets a page offer tools to an AI assistant that lives in the browser, such as the browser's own agent or an
extension. The app offers three, while the person is in the app (after the age screen and setup), and none in a browser
without WebMCP.

| Tool              | What it does                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| `get_settings`    | Reads how the app looks and reads now, and the choices each setting accepts (palettes, languages).    |
| `update_settings` | Changes mode, palette, mood colours, language, units, text weight, week start and the insights table. |
| `open_screen`     | Opens Today, Calendar, Insights, People or Settings.                                                  |

## What an assistant cannot do

- It cannot read or write her days, moods, cycle, profile, birthday, friends or shares. The tools are given only the
  preferences, the list of palettes and languages, and a way to change screen. There is no path from them to the rest.
- It cannot sign in or out, import, export or delete anything.
- The three privacy settings can only be tightened. An assistant can turn on discreet mode and "Appear offline" and turn
  off "Friends can see my mood". The opposite is refused with a sentence saying the person must do it in Settings or People.
  This is on purpose: a web page, or a message an assistant was tricked by, must not be able to show her mood to someone.

Answers are plain values, with a `refused` list that says why a value was not taken, because a thrown error is not passed
to the assistant.

## Turning it on

- **Chrome now:** in `chrome://flags`, turn on "Experimental Web Platform features", or start Chrome with
  `--enable-experimental-web-platform-features`. The API is `document.modelContext` (the older `navigator.modelContext`
  is deprecated).
- **For visitors:** WebMCP is an origin trial. Register `https://jewel998.github.io` at
  https://developer.chrome.com/origintrials, and put the key in `apps/web/.env.production` as
  `VITE_WEBMCP_ORIGIN_TRIAL`. The build then adds it to the page. The key is public and tied to the origin.

## Where it lives

`apps/web/src/utils/webmcp-tools.ts` makes the tools from a small set of inputs, so it is tested with no browser.
`apps/web/src/hooks/use-webmcp.ts` registers them with the browser and takes them away again. Types come from
`webmcp-types`.
