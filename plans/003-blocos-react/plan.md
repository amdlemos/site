# Blocos em React

Data: 2026-12-04. Origem: o usuário testou o protótipo do editor com Puck, achou a edição na própria
página muito melhor e pediu a migração completa da home. O Puck desenha a prévia com componentes
React; para não manter cada bloco em duas versões, os blocos passam a ser React, e o Astro continua
gerando o HTML estático. Um PR, três tarefas/commits. Branch `blocos-react`, empilhada sobre
`editor-local` (plano 002). O editor Puck é o plano 004, empilhado sobre este.

## Especificação e limites

Os nove blocos da home e os componentes de arte em caracteres do pacote viram componentes React
(`.tsx`). O site publicado continua sem JavaScript: o HTML sai de `renderToStaticMarkup` no build, e
nenhum componente é hidratado. A aparência não muda; a única diferença visível é a janela de código da
Abertura, que passa a mostrar `src/components/Hero.tsx` com os números de linha desse arquivo.

Fora deste PR: o editor Puck, campos editáveis na página, o cabeçalho e o rodapé (não são blocos) e o
cymh-site.

## Decisões

- Os componentes React viram HTML por `renderToStaticMarkup`, no próprio `Blocks.astro` do pacote,
  e não pelo renderer `@astrojs/react`: no build, o renderer publica o runtime do React
  (220 KB) mesmo sem página que o use. O JSX é compilado pelo `tsconfig` (`react-jsx`), sem plugin, e
  o CSS importado pelos componentes entra no bundle do Astro como antes.
- O CSS com escopo dos componentes `.astro` (arte em caracteres e visão geral do serviço) vira arquivo
  CSS importado pelo componente, com as mesmas regras e as classes BEM que já eram únicas.
- Títulos de várias linhas (`\n` no JSON, só na visão geral do serviço) usam `white-space: pre-line`
  em vez de `<br>` montado no componente: o texto chega inteiro ao elemento, o que o editor do plano
  004 precisa para editar na página.
- O React 19 põe antes do HTML um `<link rel="preload" as="image">` para cada imagem sem
  `loading="lazy"`. `Blocks.astro` tira esses links: as imagens já estão no HTML, e o `<head>` é do
  layout.
- A janela de código da Abertura lê o próprio `Hero.tsx` e mostra `className` como `class`, que é a
  marcação que a página recebe.
- Os componentes de arte do pacote trocam os exports `.astro` por `./ascii/AsciiArt` e
  `./ascii/AsciiDivider`; `react` e `react-dom` entram como peer dependencies do pacote.
- Na T1, `Blocks.astro` aceita blocos `.astro` e React ao mesmo tempo, para cada commit ficar de pé; a
  T2 converte as seções e tira o caminho `.astro`.

## Itens de revisão → tarefa

- Renderização estática de React em `Blocks.astro` e arte em caracteres em React → T1.
- Seções da home em React e `Blocks.astro` só com React → T2.
- Documentação → T3.

## T1 — React como HTML estático e arte em caracteres

Arquivos: `packages/blocos/` (`package.json`, `tsconfig.json`, `src/blocks/Blocks.astro`,
`src/ascii/*.tsx` e `*.css`, remoção dos `.astro` de arte, comentário em `bin/ascii-art.mjs`),
`sites/amdlemos/` (`package.json`, `tsconfig.json`, `src/blocks/components.ts`), `package-lock.json`.

Aceite: check e build passam; o `dist` não tem arquivo `.js`; capturas da página inteira em 390, 768,
1024, 1440 e 1920 px iguais às de antes.

Mensagem de commit: `feat: blocos em React renderizados como HTML estático`.

## T2 — Seções da home em React

Arquivos: `sites/amdlemos/src/components/` (as nove seções viram `.tsx`; `ServiceOverview.css`),
`sites/amdlemos/src/blocks/components.ts`, `sites/amdlemos/src/styles/global.css` (comentário da
vitrine da Abertura), `packages/blocos/src/blocks/Blocks.astro` e `blocks.ts` (só React, sem os
preloads de imagem).

Aceite: check e build passam; o `dist` não tem arquivo `.js`; as capturas só diferem na janela de
código da Abertura.

Mensagem de commit: `refactor: converte as seções da home para React`.

## T3 — Documentação

Arquivos: `packages/blocos/README.md`, `sites/amdlemos/CLAUDE.md`, `sites/amdlemos/DESIGN.md`,
`README.md` e `CLAUDE.md` da raiz.

Aceite: os documentos descrevem o código como ficou.

Mensagem de commit: `docs: documenta os blocos em React`.
