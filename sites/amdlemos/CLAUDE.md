# CLAUDE.md — site amdlemos

Rules for the site in `sites/amdlemos`, published at amdlemos.com. Paths below are relative to this folder. Commands, lockfile, language and working style are in the root `CLAUDE.md`.

## Architecture

Static Astro site (`output: 'static'`, `trailingSlash: 'always'`), a single institutional home for AMDLEMOS (web sites for small businesses in Maringá, PR). Section components are React, rendered to HTML at build time; nothing is hydrated, and there is no client framework, backend, CMS, analytics or forms: there must be no executable JavaScript. All assets and the font (Instrument Sans WOFF2) are local.

- `src/pages/index.astro` renders the page `home` of the `pages` collection (`src/content/pages/home.json`) between the header and the footer, with `Blocks.astro` from `@amdlemos/blocos`. The block order lives in `home.json`; today: Hero, ServiceOverview, Services, Benefits, CymhCase, Process, About, the Catedral `AsciiDivider` (from `@amdlemos/blocos`), Faq, Contact. Each section component (`src/components/<Name>.tsx`) is a full section.
- `src/layouts/BaseLayout.astro` owns language, meta/SEO and Organization JSON-LD.
- `src/config/site.ts` is the single source of confirmed business data (origin, WhatsApp, phone, email, address, CNPJ, CYMH URL, social image). It validates values at build time (throws on non-HTTPS or malformed input). `astro.config.ts` reads `origin` from it.
- `src/pages/robots.txt.ts` and `sitemap.xml.ts` are generated from `site.ts`.
- `Brand.astro` is the wordmark (lowercase `amdlemos`, square green dot).
- Styling is plain CSS in `src/styles/global.css` (design tokens + section rules); it also maps the `--ascii-*` theme of `@amdlemos/blocos` to the site tokens. `src/components/ServiceOverview.css`, imported by its component, holds that section's rules.

### Blocks and page text

- The editorial text of the home lives in `src/content/pages/home.json`, not in components. Section components receive it as props and keep only structure, images, icons and review-mode notices.
- `src/blocks/schemas.ts` holds the zod schema of each block's props and must not import components: `src/content.config.ts` reads it to validate pages, and an unknown type, invalid prop or extra key stops the build with the field path. `src/blocks/components.ts` maps each type to its component; its type makes `npm run check` fail when a schema has no component or the props do not fit it.
- To add a block: add its schema to `schemas.ts`, with a pt-BR `.meta({ title })` on the block and on every field, write the React component in `src/components/<Name>.tsx` (default export, props typed `BlockProps<'type'>`), add it to `components.ts`, then use it in the page JSON.
- Components run only at build time: `Blocks.astro` from `@amdlemos/blocos` turns them into HTML with `renderToStaticMarkup`. Never add `@astrojs/react` or `client:*` directives to the build; state, effects and event handlers never reach the page. Use `className`, camelCase SVG props (`strokeWidth`) and a `key` on list items. Header, footer and `Brand` stay `.astro`.
- Business data stays in `src/config/site.ts`; never copy contact data into the JSON. Order markers (01, 02…) come from the item position, and `\n` in a title breaks the line through `white-space: pre-line` on that title's CSS rule.
- The Hero code window reads `Hero.tsx` itself, shows `className` as `class` and replaces each `{path}` expression of the excerpt with the prop value; keep each excerpt element on one line and its expressions as plain prop paths.
- With `npm run dev`, `/_blocos/` opens the Puck block editor of `@amdlemos/blocos` (enabled in `astro.config.ts`; dev server only, nothing in the build). Its preview renders the site components with `global.css`. Fields come from the schema labels: `title` names the field, `multiline: true` makes a text box, `description` is the hint, `inline: true` makes the text editable in the preview. Publishing validates and writes `src/content/pages/<id>.json`. On `main`, level with `origin/main`, it also commits only that file (`content: atualiza a página <id> pelo editor`) and pushes it, which deploys amdlemos.com. On any other branch it only writes the file, to be reviewed and committed by hand like any source change.
- In `schemas.ts`, `line`, `paragraph` and `lines` are visible text, editable in the preview; `hidden` and `hiddenParagraph` are for text that never shows on the page (link targets, alt text, screen-reader labels) and must not be `inline`. Block schemas must not use `.transform`: the JSON props are the component props.
- In the editor preview, an `inline` field reaches the component as an element, not a string. A component that needs the text reads `useBlockEditing()` from `@amdlemos/blocos/blocks/editing`, as the Hero code window does; the FAQ uses it to keep the answers open while editing. Outside the editor it returns `null`, and the HTML does not change.
- `npm run dev` and `npm run build` pass `--force`, because Astro only revalidates cached pages when `content.config.ts` changes. In dev, `--force` also replaces a dev server of this site that is already running.

### Review-mode defaults (important)

While `site.ts` fields are empty, the site is intentionally `noindex`, robots block indexing, the sitemap has no URL and the final CTA is disabled with a notice. Fill fields only with confirmed real data; never invent domain, contact, prices, testimonials, metrics or proofs. Setting `origin` activates canonical, OG/Twitter, sitemap and permissive robots — do that only with real content and visual review. `socialImage` must point to an existing raster file in `public/images`.

### Design constraints

`DESIGN.md` is the decision record; read it before visual changes. Key points:
- The original artifact `AMDLEMOS — identidade e home.html` must stay untouched (SHA-256 `eab3f75a010d2a24a595be3d7f4aee128aa624afd5ab3817745d78e4e089ec43`); it is reference only.
- Palette tokens and the font file/CSS range are fixed by the identity (Verde Maringá `#0A6B4B`, grafite `#141618`, paper `#FAFAF8`, light green `#3FB58A` only on dark). Composition is Filament-inspired, but copy no Filament assets, text or stats.
- Copy must not promise search ranking or results; other products are "planned", not available.
- Future pages (`sites-institucionais-maringa`, `seo-local-maringa`, `projetos/cymh`, `produtos/[produto]`) are created only when approved content exists; reuse `BaseLayout`, `Brand` and tokens.

Acceptance: check at 390, 768, 1024, 1440, 1920 px; keyboard nav, skip link, focus, FAQ; one H1; local resources only.
