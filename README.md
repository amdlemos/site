# AMDLEMOS

Monorepo da AMDLEMOS com npm workspaces: o site institucional e os componentes reutilizáveis que vão formar o editor de páginas por blocos.

## Estrutura

- `sites/amdlemos/` — site publicado em amdlemos.com. Configuração, regras e decisões estão no README, no CLAUDE.md e no DESIGN.md da pasta.
- `packages/blocos/` — pacote `@amdlemos/blocos`, com componentes Astro distribuídos como fonte. Hoje traz a arte em caracteres (AsciiArt e AsciiDivider) e o gerador `ascii-art`.
- `plans/` — um plano por PR, com as decisões e o que ficou de fora.
- `apps/` — reservada ao editor de blocos (plano 002).

## Comandos

Node.js 22.12 ou superior. Na raiz:

- `npm install` — instala todos os workspaces; o único `package-lock.json` fica aqui.
- `npm run dev`, `npm run check`, `npm run build` e `npm run preview` — repassam para o site.
- `npm run ascii-art -- --help` — gerador de artes em caracteres a partir de fotos.

O deploy (`.github/workflows/deploy.yml`) instala na raiz, valida e builda o site e publica `sites/amdlemos/dist` no GitHub Pages.

## Somar um site ou um pacote

Um site novo entra em `sites/<nome>/` com o próprio `package.json`; um pacote, em `packages/<nome>/`. Os dois caminhos já estão em `workspaces`. Depois de criar a pasta, rode `npm install` na raiz e versione o lockfile. Um site usa um pacote declarando-o em `dependencies` com a versão do workspace, por exemplo `"@amdlemos/blocos": "^0.1.0"`.
