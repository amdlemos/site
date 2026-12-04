# Editor local de páginas por blocos

Data: 2026-12-04. Origem: o usuário decidiu por um editor próprio, começando local, só para a
equipe; o cliente vem depois, numa versão hospedada. Um PR, quatro tarefas/commits. Branch
`editor-local`, empilhada sobre `pagina-como-dado` (plano 001, PR #2); depois do merge de 001, a
base passa a ser `main`.

## Especificação e limites

Com `npm run dev`, o endereço `/_blocos/` abre um editor das páginas do site. Ele lista os blocos
da página, permite incluir, remover, reordenar e editar as props em formulários gerados dos
schemas, valida ao salvar, grava o JSON da página e mostra a prévia do site ao lado. Nada do editor
entra no build publicado.

Fora deste PR: versão hospedada, login, gravação pelo GitHub, acesso do cliente, criar ou apagar
páginas, upload de imagens, desfazer, arrastar para reordenar e o cymh-site.

## Decisões

- O editor é uma integração Astro do pacote (`@amdlemos/blocos/editor`), ativa só no servidor de
  desenvolvimento, e não uma aplicação em `apps/`. Ela registra rotas no próprio servidor do site:
  carrega os schemas pelo mesmo Vite que valida as páginas, sem segunda resolução de TypeScript;
  a prévia é a página real, na mesma origem, e recarrega sozinha quando o JSON muda; e qualquer
  site do monorepo ganha o editor com uma linha no `astro.config.ts`. `apps/` fica para a versão
  hospedada.
- Os formulários saem do JSON Schema que o zod gera de cada bloco (`z.toJSONSchema`, lado de
  entrada): a arte do separador aparece como lista de nomes, não como desenho. Rótulos em pt-BR e
  a marca de texto de várias linhas ficam nos schemas, via `.meta()`, para continuarem sendo a
  fonte única.
- Salvar valida com o mesmo `pageSchema` da coleção e grava o JSON de entrada, nunca a saída
  transformada. Erros voltam com o caminho do campo e aparecem junto dele.
- O `home.json` passa ao formato que o editor grava (`JSON.stringify` com 2 espaços), para o
  primeiro salvamento não reescrever o arquivo inteiro.
- A API só aceita `PUT` com `Content-Type: application/json` e `Origin` igual ao host, o que
  barra outra página aberta no navegador de gravar no disco; o id da página é validado contra
  `^[a-z0-9-]+$` e só grava na pasta de páginas.
- Cliente em TypeScript sem framework: os formulários são árvores simples, e uma dependência de UI
  não se paga num editor local. O pacote ganha `tsconfig` e `check` com `tsc`, porque o cliente não
  é importado pelo site e escaparia do `astro check`.
- A página do editor carrega os estilos por `<link>`, não por import no cliente: CSS importado liga
  o HMR do Vite na página, e cada gravação recarregaria o próprio editor, fechando os blocos e
  perdendo a rolagem. Só a prévia recarrega.

## Itens de revisão → tarefa

- Rótulos e formato canônico do JSON → T1.
- Integração, rotas da API e validação ao salvar → T2.
- Interface: lista de blocos, formulários, salvar e prévia → T3.
- Uso do editor documentado → T4.

## T1 — Rótulos nos schemas e JSON canônico

Arquivos: `sites/amdlemos/src/blocks/schemas.ts`, `packages/blocos/src/ascii/block.ts`,
`sites/amdlemos/src/content/pages/home.json`.

Trabalho: título pt-BR em cada bloco e em cada campo; `multiline` nos títulos que aceitam `\n`;
reescrever `home.json` com `JSON.stringify(page, null, 2)`.

Aceite: check e build passam; HTML igual ao de antes; o JSON Schema de cada bloco traz título em
todas as propriedades; o `home.json` reescrito tem o mesmo conteúdo.

Mensagem de commit: `feat: rotula os campos dos blocos para o editor`.

## T2 — Integração e API do editor

Arquivos: `packages/blocos/src/editor/integration.ts`, `packages/blocos/package.json` (export,
`check`, `typescript`), `packages/blocos/tsconfig.json`, `package.json` da raiz (`check` dos dois
workspaces), `package-lock.json`, `sites/amdlemos/astro.config.ts`.

Trabalho: rotas `/_blocos/` (página do editor), `GET /_blocos/api/pages`, `GET` e `PUT
/_blocos/api/pages/<id>`, com as regras das decisões.

Aceite: `npm run check` cobre o pacote e passa; build igual ao de antes, sem `/_blocos`; com o
servidor de desenvolvimento no ar, o `GET` devolve a página e os schemas com títulos, um `PUT`
inválido responde 422 com o caminho do campo, um `PUT` de outra origem é recusado e um `PUT` com a
própria página grava o mesmo arquivo.

Mensagem de commit: `feat: integração do editor de blocos no servidor de desenvolvimento`.

## T3 — Interface do editor

Arquivos: `packages/blocos/src/editor/client.ts`, `packages/blocos/src/editor/editor.css`,
`packages/blocos/src/editor/integration.ts` (página que carrega o cliente),
`packages/blocos/package.json` (exports do cliente e dos estilos, que o Vite resolve pelo nome do
pacote).

Trabalho: lista de blocos com incluir, remover e mover; formulário por tipo de campo (texto,
texto longo, número, lista de opções, objeto, lista, par); salvar com os erros nos campos; prévia
ao lado, recarregada após salvar.

Aceite: `npm run check` passa; num Chromium headless, `/_blocos/` monta os dez blocos da home com
os rótulos; editar, salvar e desfazer à mão no navegador funciona (roteiro no relatório).

Mensagem de commit: `feat: interface do editor de blocos`.

## T4 — Documentação

Arquivos: `packages/blocos/README.md`, `sites/amdlemos/CLAUDE.md`, `README.md` e `CLAUDE.md` da
raiz (comandos e o papel de `apps/`).

Trabalho: como ativar o editor num site e o que ele grava; no site, onde abrir e que o JSON
continua sendo revisado e commitado à mão.

Aceite: os documentos descrevem o código como ficou.

Mensagem de commit: `docs: documenta o editor local de blocos`.
