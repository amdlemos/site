# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository

npm workspaces monorepo for AMDLEMOS.

- `sites/amdlemos/` — the institutional site, published at amdlemos.com. Read `sites/amdlemos/CLAUDE.md` before working there; `sites/amdlemos/DESIGN.md` is its decision record.
- `sites/cymhseguros/` — the site of the client CYMH Corretora de Seguros, copied from `cymhseguros/cymh-site` and published at cymhseguros.com.br by that repository. Read `sites/cymhseguros/README.md` before working there; its output must not change unless the client asks.
- `packages/blocos/` — `@amdlemos/blocos`, reusable components for the Astro sites shipped as source (`.astro`, `.ts` and `.tsx`, no build step); blocks are React rendered to static HTML at build time. See `packages/blocos/README.md`.
- `plans/` — one folder per PR, recording decisions.
- `apps/` — reserved for the hosted version of the block editor.

## Commands

Node.js >= 22.12. No test suite or linter; validation is type-check plus build. Run from the repository root:

- `npm run dev` — Astro dev server for the institutional site; the block editor opens at `/_blocos/`
- `npm run dev:cymhseguros`, `npm run build:cymhseguros`, `npm run preview:cymhseguros` — the same for the CYMH site
- `npm run check` — `tsc` on `@amdlemos/blocos`, then `astro check` (TypeScript/Astro diagnostics) on both sites
- `npm run build` — static build to `sites/amdlemos/dist/`
- `npm run preview` — serve the built output
- `npm run ascii-art -- --help` — ASCII art generator from `@amdlemos/blocos`

There is a single `package-lock.json`, at the root. Install with `npm install` at the root, never inside a workspace. Always commit `package-lock.json` alongside sources; never fabricate a lockfile offline.

## Package rules

- `@amdlemos/blocos` never depends on a site: no site tokens (`--color-*`, `--font-*`) and no site data. Components theme through their own CSS custom properties with defaults (such as `--ascii-*`), which each site maps to its tokens.
- A component moves into the package only when a second site needs it.
- Public imports are the subpaths in `exports` of `packages/blocos/package.json`; add an entry for every new public file.

## Language

The project language is Portuguese (pt-BR) for copy, docs and commit messages (Conventional style, e.g. `style: ...`).

## Working style

Keep the workflow lightweight and direct.

- Do not use `/plan-review`, `/review`, review agents, or similar review workflows unless explicitly requested.
- Do not ask another agent/model to validate plans or implementations by default.
- For normal tasks, inspect the relevant files, make the change, run the appropriate validation (`npm run check` and/or `npm run build`), and report the result.
- Do not create elaborate implementation plans for small or straightforward changes.
- Do not stop for approval between routine implementation steps unless a decision genuinely requires user input.
- Visual review means checking the resulting page against the project's design constraints and requested viewport sizes; it does not imply invoking a separate review workflow.
