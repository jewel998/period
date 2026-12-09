# Untitled UI source in this package

Source: https://github.com/untitleduico/react (MIT, Copyright (c) 2025 Untitled UI).
Free components only. Copied from `main` on 2026-12-08.

Rule: restyle through tokens and wrapper components in `@period/ui`. Edit a file here only for the
reasons below, and record every edit in this list.

## Local edits

| File                                     | Edit                                                                                 | Reason                                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `src/components/base/buttons/button.tsx` | `@/utils/*` imports changed to `@period/components/utils/*`                          | The `@/` alias only works inside one package                                             |
| `src/components/base/buttons/button.tsx` | Removed the `before:` inner-highlight classes on `primary` and `primary-destructive` | Flat look. It is a bevel effect, not a shadow token, so the theme reset cannot remove it |

## Files copied unchanged

`src/styles/theme.css`, `src/styles/globals.css`, `src/styles/typography.css`,
`src/utils/cx.ts`, `src/utils/is-react-component.ts`.
