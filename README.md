# Period

Period and flow tracking PWA. Offline first, Firebase for auth and data, served from
https://jewel998.github.io/period/.

## Requirements

- Node 22.19 or newer
- pnpm 12 (`npm i -g pnpm@12.26.0`)

## Commands

| Command                               | What it does                                   |
| ------------------------------------- | ---------------------------------------------- |
| `pnpm install`                        | Install and register the git hooks             |
| `pnpm dev`                            | Run the web app                                |
| `pnpm build`                          | Build everything                               |
| `pnpm --filter @period/web build:dev` | Build against the development Firebase project |
| `pnpm typecheck` / `pnpm test`        | Type-check and run unit tests                  |
| `pnpm lint` / `pnpm fmt`              | Oxlint and Oxfmt                               |
| `pnpm --filter @period/tokens check`  | Contrast-check every theme                     |
| `pnpm --filter @period/i18n extract`  | Update translation catalogues                  |

## Layout

```
apps/web            the PWA
packages/components Untitled UI source (free components), see UPSTREAM.md
packages/ui         app components (avatar, builder, icons, friend strip), brand styles, fonts, motion
packages/avatars    draws avatars as SVG data: built human faces and preset characters
packages/core       pure domain logic: prediction, dates, profile and avatar rules
packages/data       application services: the Predictor Service
packages/tokens     themes (themes/*.json), colour scale generator, checks
packages/i18n       Lingui config, catalogues, locale negotiation
```

Adding a theme: create `packages/tokens/themes/<id>.json` with an `id`, a `name` and a `seed`
colour, then run `pnpm --filter @period/tokens check`.

## Commits

Conventional Commits with a scope from `commitlint.config.mjs`, for example
`feat(web): add the calendar view`.

## Storybook

`pnpm storybook` runs it at http://localhost:6006. Every story doubles as an accessibility test, run
with `pnpm test`. It is published with the app at `/period/storybook/`.

## Architecture checks

`pnpm check:arch` runs the import-cycle, layer, folder-structure and package-graph checks. The rules
are in [docs/architecture.md](docs/architecture.md).

## Environments

Two Firebase projects, chosen by the build mode:

| Mode        | Env file                    | Used by                               |
| ----------- | --------------------------- | ------------------------------------- |
| development | `apps/web/.env.development` | `pnpm dev`, `pnpm build:dev`          |
| production  | `apps/web/.env.production`  | `pnpm build`, the GitHub Pages deploy |

Fill in each file from Firebase console, Project settings. The values are public by design. The development
project's id must contain `-dev`, and a build stops with a clear message if a production build points at it.
Personal overrides go in `.env.local`, which is not committed. `.firebaserc` has the project aliases for the
Firebase CLI.

## Design documents

| File                                                           | What it is                                                  |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| [docs/PROJECT.md](docs/PROJECT.md)                             | Decisions, risks, security and privacy, roadmap             |
| [docs/HLD.md](docs/HLD.md)                                     | Architecture: layers, modules, memory, rendering, cost      |
| [docs/LLD.md](docs/LLD.md)                                     | Detailed design: data, authorization, prediction, screens   |
| [docs/PREDICTION.md](docs/PREDICTION.md)                       | Prediction research, method, evidence and limits            |
| [docs/blueprint/blueprint.html](docs/blueprint/blueprint.html) | UI blueprint: flows and every planned screen (open locally) |
| [docs/RULES-CHECKLIST.md](docs/RULES-CHECKLIST.md)             | Manual security-rules checks, run before release            |
