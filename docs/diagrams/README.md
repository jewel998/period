# Diagrams

Each `.mmd` file is a [Mermaid](https://mermaid.js.org) source. The `.png` beside it is the rendered
image that the design documents embed. Edit the source, then re-render.

Re-render one diagram, using the Chrome that is already installed (no browser download):

```sh
# pp.json
# { "executablePath": "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
#   "headless": "new", "args": ["--no-sandbox", "--disable-gpu"] }

PUPPETEER_SKIP_DOWNLOAD=1 npx @mermaid-js/mermaid-cli -i l3-data-model.mmd -o l3-data-model.png -p pp.json -b white -s 2
```

| File          | Used in                                                                                                                                                                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `h1` to `h4`  | HLD: context, runtime, offline write, delivery                                                                                                                                                                                               |
| `u1` to `u3`  | UI blueprint: first run and tabs, owner's sharing flow, invited person's flow                                                                                                                                                                |
| `l1` to `l14` | LLD: packages, layers by folder, data model, invite flow, app states, theme decision, cycle prediction, service worker, screens, read and grant authorization, share lifecycle, grant lifecycle, Predictor Service flow, device cache window |
