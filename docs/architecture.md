# Architecture

Where code lives, what may import what, and the gates that enforce it. If a rule here is
inconvenient, change the rule (and the gate) in a PR instead of working around it.

## Packages

```
apps/web            the PWA (and later apps/storybook)
packages/components Untitled UI source, see its UPSTREAM.md
packages/ui         app components, brand styles, fonts, motion
packages/tokens     themes, colour scale generator, contrast checks
packages/i18n       Lingui config, catalogues, locale negotiation
packages/core       pure domain logic: cycle prediction, local dates, profile rules ✅
packages/avatars    avatar drawing as SVG data, no React ✅ (depends on core only)
packages/data       application services: Predictor Service ✅ (hooks, stores, batcher planned)
packages/firebase   (planned) Firestore access, schemas, write batching
```

Allowed workspace dependencies are the table in `tools/check-workspace-graph.mjs`. A new package
must be added there, which forces the layering decision. No cycles between packages.

## Folders inside `src/`

Every package and app keeps code under `src/<layer>/`. Nothing else is allowed at the top level
except `main.tsx` and `env.d.ts`.

| Folder               | Holds                                                                      | May import from                                    |
| -------------------- | -------------------------------------------------------------------------- | -------------------------------------------------- |
| `constants/`         | Fixed values, and the type derived from them (`BRAND_STEPS` + `BrandStep`) | types                                              |
| `types/`             | Hand-written types only. No runtime code, `import type` only               | constants                                          |
| `schemas/`           | Valibot schemas and the types inferred from them                           | types, constants                                   |
| `utils/`             | Pure functions. No React, no I/O, no browser or Node APIs                  | schemas, types, constants                          |
| `services/`          | Code that talks to the outside: browser APIs, network, storage, Firebase   | utils, schemas, types, constants                   |
| `stores/`            | Zustand stores (client state, never copies of server data)                 | services, utils, schemas, types, constants         |
| `hooks/`             | React hooks, files named `use-<thing>.ts`                                  | stores, services, utils, schemas, types, constants |
| `components/`        | React components, `.tsx`, stories and tests beside them                    | hooks, utils, schemas, types, constants            |
| `features/<name>/`   | A product feature with its own layer folders (apps only)                   | all of the above, never another feature            |
| `app/`               | Shell: providers, routing, composition                                     | everything                                         |
| `node/`              | Build-time Node code (Vite plugins, file loaders)                          | utils, schemas, types, constants                   |
| `styles/`, `assets/` | CSS, images                                                                | nothing                                            |

Components get data through hooks, never from `services/` directly, so every component can be
rendered in Storybook without a backend.

## Naming

- Files are kebab-case: `day-cell.tsx`, `use-today.ts`, `to-css.test.ts`.
- Name a file for what it holds. `types.ts`, `utils.ts`, `helpers.ts`, `common.ts`,
  `constants.ts` and `index.ts` are rejected.
- Tests and stories sit beside the file they cover (`*.test.ts`, `*.stories.tsx`).
- No barrels and no re-exports (`export * from`, `export { x } from`). Import from the real file.
  Packages expose folders through `exports` patterns, e.g. `@period/tokens/utils/*`.
- Do not reach into another package by relative path. Use its package name.

## Gates

| Gate                                                                | Catches                                                                                                                                                                | Runs                   |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Oxlint `import/no-cycle` (types included), `import/no-self-import`  | File import cycles, as you type                                                                                                                                        | editor, pre-commit, CI |
| `pnpm check:structure` (`tools/check-structure.mjs`)                | Folder and file-name rules, barrels, re-exports, `types/` with runtime code, relative imports into other packages                                                      | pre-commit, CI         |
| `pnpm check:cycles` (dependency-cruiser, `.dependency-cruiser.cjs`) | Cycles across the whole graph, imports that point up the layer table, features importing each other, React or Node APIs in pure layers, browser code importing `node/` | pre-push, CI           |
| `pnpm check:graph` (`tools/check-workspace-graph.mjs`)              | Package cycles and package dependencies outside the table                                                                                                              | pre-push, CI           |
| `pnpm test:tools`                                                   | The checkers themselves                                                                                                                                                | pre-push, CI           |

`pnpm check:arch` runs the three architecture checks together.

## Exceptions

- `packages/components` keeps Untitled UI's own layout and is skipped by the structure checker and
  by the pure-layer rule. Every edit there is listed in its `UPSTREAM.md`.
- Tests and stories are exempt from the layer rules, since they need to reach across layers.

## Adding things

- **A package:** create it, add it to `ALLOWED` in `tools/check-workspace-graph.mjs`, and add its
  scope to `commitlint.config.mjs`.
- **A feature:** `apps/web/src/features/<name>/{components,hooks,utils,types,...}`. Code that two
  features need moves up into the package layers, not sideways.
- **A layer folder:** add it to `SRC_DIRS` in the structure checker and to `ALLOWED` in the
  dependency-cruiser config, and describe it in the table above.

## Not covered

- The checks see static imports only. A dynamic `import(variable)` is invisible to them.
- `types/` purity is checked by pattern, not by the compiler.

## Stories and the accessibility gate

Every component gets a `*.stories.tsx` beside it. Stories are accessibility tests by default:
`apps/storybook/.storybook/preview.tsx` sets `a11y.test` to `"error"`, so every story is checked
with axe (WCAG 2.0 to 2.2 AA plus best practice) in real Chrome, and a violation fails the build.
`play` functions run in the same pass, so interaction tests ride along.

- A known gap on one story: set `parameters.a11y.test = "todo"` on that story, with a comment saying
  why. Do not switch the gate off.
- `pnpm test` runs it, and CI installs Playwright's Chromium first. Locally it uses the Chrome that is
  already installed.
- The toolbar has a palette picker, light and dark mode, a pseudo-language that stretches strings,
  and phone viewports at 320, 375 and 430 px.
- Storybook is published at `/period/storybook/` next to the app.
- axe finds only part of the problems. Screen-reader behaviour still needs a manual pass on a real
  device.

## Squircle gate

`pnpm check:squircle` (run by `check:arch`) fails if the rule that gives every box squircle corners is missing from
`packages/ui/src/styles/brand.css`, or if any source file sets another `corner-shape`.
