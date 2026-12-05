# AMDLEMOS

Monorepo da AMDLEMOS com npm workspaces: o site institucional, o site da CYMH Corretora de Seguros e os componentes reutilizáveis de páginas por blocos, com o editor dessas páginas.

## Estrutura

- `sites/amdlemos/` — site publicado em amdlemos.com. Configuração, regras e decisões estão no README, no CLAUDE.md e no DESIGN.md da pasta.
- `sites/cymhseguros/` — site da CYMH Corretora de Seguros, cliente, publicado em cymhseguros.com.br pelo repositório `cymhseguros/cymh-site`. Veja o README da pasta.
- `packages/blocos/` — pacote `@amdlemos/blocos`, com componentes para os sites Astro distribuídos como fonte (blocos em React, que viram HTML no build). Hoje traz o contrato de páginas por blocos, o editor de páginas (Puck), a arte em caracteres (AsciiArt e AsciiDivider) e o gerador `ascii-art`.
- `plans/` — um plano por PR, com as decisões e o que ficou de fora.
- `apps/` — reservada à versão hospedada do editor de blocos.

## Comandos

Node.js 22.12 ou superior. Na raiz:

- `npm install` — instala todos os workspaces; o único `package-lock.json` fica aqui.
- `npm run dev`, `npm run build` e `npm run preview` — repassam para o site institucional. Com o `npm run dev` no ar, o editor de blocos abre em `/_blocos/`.
- `npm run dev:cymhseguros`, `npm run build:cymhseguros` e `npm run preview:cymhseguros` — o mesmo para o site da CYMH.
- `npm run check` — `tsc` no pacote `@amdlemos/blocos` e `astro check` nos dois sites.
- `npm run ascii-art -- --help` — gerador de artes em caracteres a partir de fotos.

O deploy (`.github/workflows/deploy.yml`) instala na raiz, valida e builda o site e publica `sites/amdlemos/dist` no GitHub Pages. Na `main`, o botão Publicar do editor faz o commit da página e o envia, o que dispara o deploy. O site da CYMH tem o próprio workflow (`.github/workflows/deploy-cymhseguros.yml`): ele valida e builda o site e avisa o repositório `cymhseguros/cymh-site`, dono do domínio, que publica o build.

## Somar um site ou um pacote

Um site novo entra em `sites/<nome>/` com o próprio `package.json`; um pacote, em `packages/<nome>/`. Os dois caminhos já estão em `workspaces`. Depois de criar a pasta, rode `npm install` na raiz e versione o lockfile. Um site usa um pacote declarando-o em `dependencies` com a versão do workspace, por exemplo `"@amdlemos/blocos": "^0.1.0"`.
