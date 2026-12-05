# Página como dado: a home montada por blocos

Data: 2026-12-04. Origem: o CMS planejado precisa que escolher, ordenar e editar componentes seja
editar dados, não código. Um PR, quatro tarefas/commits. Branch `pagina-como-dado`, base `main`,
com o plano 000 já integrado.

## Especificação e limites

A home de `sites/amdlemos` passa a ser desenhada a partir de `src/content/pages/home.json`: uma
lista ordenada de blocos `{ "type": ..., "props": ... }`, validada no build. Cada seção vira um
bloco com schema das suas props, e os textos saem dos componentes para o JSON. A página publicada
não muda.

Fora deste PR: editor (002), cymh-site (003), páginas além da home, cabeçalho e rodapé como blocos,
promoção de blocos do site para o pacote e pacote de tokens.

## Decisões

- Um bloco é um componente `.astro` mais um schema zod (`astro/zod`) com as props editáveis. O
  schema é a fonte única: valida o JSON no build e vai gerar os formulários do editor em 002.
- Schemas e componentes ficam em módulos separados: `src/blocks/schemas.ts` não importa
  componentes, porque o `content.config.ts` o lê na sincronização do conteúdo, e lá carregar
  componentes com imagens é frágil. `src/blocks/components.ts` liga cada tipo ao componente, e o
  tipo `BlockComponents` acusa no `check` bloco sem componente ou props que não servem a ele.
- O contrato (tipos, `pageSchema` e o renderizador `Blocks.astro`) fica em `@amdlemos/blocos`, para
  qualquer site usar. A lista de blocos é de cada site: os do pacote mais os próprios. Blocos e
  props são objetos estritos: chave desconhecida no JSON para o build, em vez de sumir calada.
- Só o separador ASCII entra no pacote como bloco, porque já é genérico. As seções da home viram
  blocos do site: ficam no pacote quando um segundo site precisar delas (003), não antes, para o
  contrato nascer de dois usos reais e não de suposição.
- Páginas são uma coleção de conteúdo do Astro (`pages`), com o schema montado a partir da lista
  de blocos do site. Erro de tipo de bloco ou de prop para o build com o caminho do campo.
- Dados confirmados do negócio continuam em `src/config/site.ts`, com a validação que já têm; os
  blocos do site continuam lendo de lá. O JSON guarda só texto editorial, sem duplicar contato.
- Cabeçalho e rodapé continuam no layout: são moldura da página, não blocos escolhidos por página.
- A janela de código do hero continua lendo o próprio Hero.astro, com os números de linha reais,
  e troca cada expressão `{caminho}` do trecho pelo valor da prop. Com o texto no JSON, o fonte
  mostraria `{title}` cru; com a troca, a janela mostra a marcação que a página recebe. Só os
  números mudam, porque o trecho desce no arquivo: fixá-los em 40 obrigaria a espremer o código.
- Números de ordem (01, 02…) de cartões e itens saem da posição na lista, não do JSON: são só
  marcadores de ordem, e reordenar no editor não pode deixá-los fora de sequência.
- O separador escolhe a arte por nome (`catedral`) entre as artes do pacote: o JSON não guarda
  desenho. O schema transforma o nome na arte, e `AsciiDivider` continua recebendo a arte.

## Itens de revisão → tarefa

- Contrato de bloco, renderizador, coleção `pages` e home desenhada pelo JSON → T1.
- Props e schemas das seções do topo, com a janela do hero vinda das props → T2.
- Props e schemas das demais seções → T3.
- Regras do site, decisão do hero e contrato documentados → T4.

## T1 — Contrato, coleção e home pelo JSON

Arquivos: `packages/blocos/src/blocks/` (definição de bloco e `Blocks.astro`),
`packages/blocos/src/ascii/` (bloco do separador), `packages/blocos/package.json` (exports),
`sites/amdlemos/src/blocks/schemas.ts` e `components.ts`, `sites/amdlemos/src/content.config.ts`,
`sites/amdlemos/src/content/pages/home.json`, `sites/amdlemos/src/pages/index.astro`, este plano.

Trabalho: criar o contrato e o renderizador; registrar o separador com props de arte, rótulos e
legendas; registrar as seções atuais como blocos de schema vazio; listar os blocos da home no JSON,
na ordem de hoje; trocar a composição fixa de `index.astro` pelo renderizador.

Aceite: check e build passam; HTML igual ao de antes, salvo `data-astro-cid`. Trocar dois blocos de
lugar no JSON troca as seções na página. Um tipo inexistente ou uma prop inválida no JSON param o
build citando o campo (testado com edição temporária, desfeita).

Comandos de teste: `npm run check`, `npm run build`, `git diff --check` e comparação do HTML.

Mensagem de commit: `feat: monta a home a partir de blocos descritos em JSON`.

## T2 — Props das seções do topo

Arquivos: `Hero.astro`, `ServiceOverview.astro`, `Services.astro` e `Benefits.astro` em
`sites/amdlemos/src/components/`, `sites/amdlemos/src/blocks/schemas.ts`, `home.json`.

Trabalho: cada seção recebe seus textos e listas por props com schema; os textos vão para o JSON.
A janela de código do hero troca as expressões do trecho pelos valores das props, com o destaque
de hoje.

Aceite: HTML igual ao de antes, salvo `data-astro-cid` e os números da janela do hero, que seguem a
posição real do trecho em Hero.astro; nenhum texto editorial dessas seções sobra nos componentes;
mudar o título no JSON muda o H1 e a linha destacada da janela.

Comandos de teste: `npm run check`, `npm run build`, `git diff --check` e comparação do HTML.

Mensagem de commit: `refactor: passa os textos do topo da home para props`.

## T3 — Props das demais seções

Arquivos: `CymhCase.astro`, `Process.astro`, `About.astro`, `Faq.astro` e `Contact.astro` em
`sites/amdlemos/src/components/`, `sites/amdlemos/src/blocks/schemas.ts`, `home.json`.

Trabalho: o mesmo de T2. Imagens continuam importadas pelos componentes; o JSON escolhe textos.
Contato e dados do negócio continuam vindo de `site.ts`, inclusive o aviso de contato pendente.

Aceite: HTML igual ao de antes, salvo `data-astro-cid`; nenhum texto editorial dessas seções sobra
nos componentes; o modo de revisão (`noindex`, contato desativado) continua igual com `site.ts`
vazio.

Comandos de teste: `npm run check`, `npm run build`, `git diff --check` e comparação do HTML.

Mensagem de commit: `refactor: passa os textos das demais seções para props`.

## T4 — Documentação

Arquivos: `sites/amdlemos/CLAUDE.md`, `sites/amdlemos/DESIGN.md`, `packages/blocos/README.md`.

Trabalho: o site registra que o texto da home mora em `home.json` e como somar um bloco; o
`DESIGN.md` registra a nova origem da janela do hero; o pacote documenta o contrato de bloco e o
renderizador.

Aceite: os três documentos descrevem o código como ele ficou; nenhuma regra anterior do site some.

Comandos de teste: `git diff --check`.

Mensagem de commit: `docs: documenta a home montada por blocos`.
