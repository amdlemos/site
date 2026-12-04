# Monorepo com o pacote de blocos

Data: 2026-12-04. Origem: pedido do usuário para reutilizar componentes em outros sites, como o
cymh-site, e caminhar para um CMS em que a equipe AMDLEMOS, e depois o cliente, monte páginas com
blocos. Um PR, três tarefas/commits. Branch `monorepo`, base `main` (publicar antes os commits
locais de `main`, para o PR mostrar só esta mudança).

Sequência: 000 monorepo → 001 página como dado → 002 editor da equipe → 003 cymh-site com o pacote.
Os planos 002 e 003 são escritos quando 001 estiver pronto: dependem dos schemas de 001 e de duas
decisões abertas (editor próprio ou pronto; distribuição do pacote).

## Especificação e limites

O repositório amdlemos/site vira monorepo com npm workspaces: o site em `sites/amdlemos` e o pacote
`@amdlemos/blocos` em `packages/blocos`, começando pelos componentes ASCII e pelo gerador. O site
publicado não muda: mesma saída estática, mesmo deploy em amdlemos.com.

Fora deste PR: página como dado, editor, cymh-site, publicação do pacote no npm e tokens comuns.

## Decisões

- npm workspaces, sem pnpm nem Turborepo: o projeto já usa npm e seu lockfile, e dois pacotes não
  pedem ferramenta nova. Turborepo entra se o build de vários sites ficar lento.
- O monorepo é o próprio amdlemos/site, com `git mv`, para o histórico seguir os arquivos. O nome do
  repositório no GitHub não muda agora.
- O cymh-site continua em cymhseguros/cymh-site e vai consumir o pacote versionado (003). O GitHub
  Pages publica um site por repositório, e o domínio e o deploy do cliente já estão lá.
- Pastas: `sites/<site>` para sites, `packages/<pacote>` para bibliotecas, `apps/` reservada ao
  editor (002). Workspaces: `packages/*` e `sites/*`.
- O pacote publica `.astro` e `.ts` sem etapa de build, como as bibliotecas de componentes Astro:
  o site compila o que importa. `astro` é peer dependency. Importações públicas, por subcaminho:
  `@amdlemos/blocos/ascii/AsciiArt.astro`, `.../ascii/AsciiDivider.astro`, `.../ascii/art` e
  `.../ascii/arts/<nome>`.
- A Catedral vai para o pacote junto dos componentes: serve a qualquer site de Maringá. Artes
  geradas importam o tipo de `@amdlemos/blocos/ascii/art`, o que vale dentro e fora do pacote.
- O gerador vira o executável `ascii-art` do pacote; `npm run ascii-art` na raiz continua valendo.
  `sharp` é peer dependency opcional: o Astro já o instala, e quem só usa os componentes não precisa.
- Cores e fonte continuam nas variáveis `--ascii-*` com padrão próprio; cada site as liga aos seus
  tokens. Não há pacote de tokens: só um site usa o pacote, e a paleta da CYMH é outra.
- `CLAUDE.md` da raiz fica com as regras comuns (Node, validação, lockfile, idioma, git); as do
  site (sem JavaScript, modo de revisão, restrições de design, artefato) vão para
  `sites/amdlemos/CLAUDE.md`, junto do `DESIGN.md` e do artefato. O artefato é movido, não editado:
  o SHA-256 continua o mesmo.

## Itens de revisão → tarefa

- Workspaces e site movido sem mudar a saída nem o deploy → T1.
- Pacote com ASCII e gerador; site consumindo o pacote → T2.
- Documentação do monorepo, do site e do pacote → T3.

## T1 — Workspaces e site em sites/amdlemos

Arquivos: `package.json` da raiz (novo), `sites/amdlemos/package.json` (o atual, como pacote do
site), `package-lock.json`, `src/`, `public/`, `astro.config.ts`, `tsconfig.json`, `DESIGN.md` e o
artefato movidos para `sites/amdlemos/`, `.github/workflows/deploy.yml`, este plano.

Trabalho: raiz privada com os workspaces e scripts `dev`, `check`, `build`, `preview` e `ascii-art`
que delegam ao site. Mover os arquivos. O workflow instala na raiz, valida e builda o workspace do
site e publica `sites/amdlemos/dist`, com `PAGES_SITE` e `PAGES_BASE` iguais. Lockfile gerado por
`npm install` com rede.

Aceite: `npm ci`, `npm run check` e `npm run build` passam na raiz. `sites/amdlemos/dist` é idêntico
ao `dist` de antes, salvo hashes `data-astro-cid` se o caminho entrar no cálculo. SHA-256 do
artefato inalterado. O workflow aponta para o workspace e o `dist` certos.

Comandos de teste: `npm ci`, `npm run check`, `npm run build`, `git diff --check` e a comparação
dos dois `dist`.

Mensagem de commit: `chore: transforma o repositório em monorepo com npm workspaces`.

## T2 — Pacote @amdlemos/blocos com os componentes ASCII

Arquivos: `packages/blocos/package.json`; `AsciiArt.astro`, `AsciiDivider.astro`, `art.ts` e
`arts/catedral.ts` movidos para `packages/blocos/src/ascii/`; `scripts/ascii-art.mjs` movido para
`packages/blocos/bin/ascii-art.mjs`; `sites/amdlemos/package.json`, `sites/amdlemos/src/pages/index.astro`,
`package.json` da raiz e `package-lock.json`.

Trabalho: mover, declarar exports, peers e o executável, trocar as importações do site pelo pacote
e fazer o gerador escrever a importação do tipo pelo nome do pacote.

Aceite: check e build passam; o HTML é o de antes, salvo `data-astro-cid`. `npm run ascii-art --
--help` funciona, e uma arte gerada de foto de teste em `packages/blocos/src/ascii/arts/` compila
(e é apagada). Nenhum arquivo do pacote cita tokens do site (`--color-`, `--font-code`).

Comandos de teste: `npm run check`, `npm run build`, `npm run ascii-art -- --help`, `git diff --check`.

Mensagem de commit: `refactor: extrai os componentes ASCII para o pacote @amdlemos/blocos`.

## T3 — Documentação

Arquivos: `README.md` e `CLAUDE.md` da raiz; `sites/amdlemos/README.md`, `sites/amdlemos/CLAUDE.md`
e `sites/amdlemos/DESIGN.md`; `packages/blocos/README.md`.

Trabalho: raiz descreve a estrutura, os comandos e como somar um site ou pacote; o site recebe suas
regras e o README atual; o pacote explica a instalação em outro projeto, as variáveis `--ascii-*`
e o gerador. Caminhos citados passam a ser os novos.

Aceite: nenhum caminho citado aponta para arquivo inexistente; as regras do site aparecem inteiras
no novo `CLAUDE.md`, sem perda nem acréscimo de conteúdo além dos caminhos.

Comandos de teste: `git diff --check` e conferência dos caminhos citados.

Mensagem de commit: `docs: documenta o monorepo, o site e o pacote de blocos`.
