# Editor de blocos com Puck

Data: 2026-12-04. Origem: o usuário testou o protótipo com Puck (editar na própria página, prévia a
cada tecla) e pediu a migração completa. Um PR, quatro tarefas/commits. Branch `editor-puck`,
empilhada sobre `blocos-react` (plano 003), que está sobre `editor-local` (plano 002).

## Especificação e limites

Com `npm run dev`, `/_blocos/` abre o editor Puck de uma página (`?pagina=<id>`, padrão `home`, com
troca no cabeçalho). A prévia mostra todos os blocos com os componentes e o CSS do site. O texto
visível é editado na própria prévia; destinos de links, textos alternativos, âncoras, ícones, arte e
tamanho ficam no painel. Blocos são incluídos pela lista, arrastados, duplicados e excluídos.
Publicar valida com os schemas do site e grava o JSON; nada é gravado antes. A API do plano 002
continua igual, e nada do editor entra no build.

Fora deste PR: versão hospedada, login, criar ou apagar páginas, upload de imagens, cabeçalho e
rodapé na prévia e o cymh-site.

## Decisões

- Puck (`@puckeditor/core` 0.24, MIT) substitui a interface de formulários do plano 002, que sai.
- A página do editor continua servida pela integração (HTML mínimo e o cliente pelo Vite), sem
  `@astrojs/react`: o React fica fora do build e não precisa de renderer. Só no dev, a integração
  pré-empacota React e Puck (`optimizeDeps.include`); sem isso, o Vite só os descobre na primeira
  visita e recarrega a página.
- O cliente recebe os componentes e o CSS global do site por um módulo virtual, com as opções
  `components` e `styles` da integração. O CSS global entra só no iframe da prévia, para não
  estilizar a interface do Puck.
- Os campos do Puck saem do JSON Schema que a API já devolve: `title`, `multiline`, `description`
  (dica do rótulo), enum como lista, número, objetos, listas com mínimo e máximo e valores iniciais
  válidos. O campo de lista do Puck só aceita objetos, então tuplas viram `{ 0, 1 }` e listas de
  texto viram itens `{ value }`, só dentro do editor. Ao publicar, voltam ao formato do JSON, com as
  chaves na ordem em que estavam.
- As props do JSON são as props do componente. O schema do separador deixa de trocar o nome da arte
  pelo desenho; quem troca é um componente de bloco do pacote. Sem transformações, a prévia não
  precisa rodar o zod no navegador.
- O `dev` e o `build` do site limpam o cache de conteúdo (`--force`). O Astro só invalida esse cache
  quando o `content.config.ts` muda, e os schemas ficam em outro módulo. Sem isso, uma mudança de
  schema não revalida as páginas: o build local passa onde o da publicação falha. Foi o que aconteceu
  na T1, que serviu o desenho guardado no lugar do nome. No `dev`, o `--force` do Astro 7 também
  substitui um servidor do site que já esteja no ar, em vez de recusar a subir; isso evita servidores
  esquecidos.
- Edição na página é opt-in por campo (`.meta({ inline: true })`). Na prévia, o Puck entrega um
  elemento editável no lugar do texto, e isso quebraria atributos e contas. Sem a marca, o campo
  fica só no painel.
- No editor, cada bloco recebe por contexto (`@amdlemos/blocos/blocks/editing`) as props como estão
  no JSON. A janela de código da Abertura mostra o texto enquanto ele é digitado. As Dúvidas abrem
  as respostas, e clicar na pergunta não as fecha. Fora do editor o contexto é nulo, e o HTML não
  muda.
- Depois de publicar, o editor dispensa por 5 s a recarga que o Astro manda a todas as páginas
  abertas quando o JSON muda, porque o estado na tela já é o gravado. Erros de validação aparecem
  no cabeçalho, com o caminho em rótulos.

## Itens → tarefa

- Separador sem transformação no schema e cache de conteúdo limpo a cada build → T1.
- Editor Puck com edição no painel; sai a interface do plano 002 → T2.
- Edição de texto na própria prévia → T3.
- Documentação → T4.

## T1 — Props do JSON iguais às do componente

Arquivos: `packages/blocos/src/ascii/` (`block.ts`, `catalog.ts`, `AsciiDividerBlock.tsx`),
`packages/blocos/package.json` (export), `sites/amdlemos/src/blocks/components.ts`,
`sites/amdlemos/package.json` (`--force` no `dev` e no `build`).

Aceite: check e build passam; capturas iguais às do fim do plano 003.

Mensagem de commit: `refactor: separador recebe a arte pelo nome`.

## T2 — Editor Puck

Arquivos: `packages/blocos/` (`package.json`, `src/editor/integration.ts`, `client.tsx`, `fields.ts`,
`site.d.ts`; removidos `client.ts` e `editor.css`), `package-lock.json`.

Aceite: check e build passam; o `dist` não muda. No navegador, com uma página de teste: `/_blocos/`
mostra os 10 blocos com o CSS do site; editar um campo no painel atualiza a prévia; nada é gravado
antes de publicar; um erro de validação aparece e não grava; publicar grava só a mudança; o editor
não recarrega.

Mensagem de commit: `feat: editor de blocos com Puck`.

## T3 — Edição na própria prévia

Arquivos: `packages/blocos/` (`src/blocks/editing.ts`, `package.json`, `src/editor/fields.ts`,
`client.tsx`, `src/ascii/block.ts`), `sites/amdlemos/src/blocks/schemas.ts`,
`sites/amdlemos/src/components/Hero.tsx` e `Faq.tsx`.

Aceite: check e build passam; as capturas só diferem nos números de linha da janela de código. No
navegador: digitar no título da Abertura atualiza a janela de código; as respostas das Dúvidas
ficam abertas; publicar grava só a mudança.

Mensagem de commit: `feat: edição de texto na própria prévia do editor`.

## T4 — Documentação

Arquivos: `packages/blocos/README.md`, `sites/amdlemos/CLAUDE.md`, `sites/amdlemos/DESIGN.md`,
`README.md` da raiz.

Aceite: os documentos descrevem o código como ficou.

Mensagem de commit: `docs: documenta o editor de blocos com Puck`.
