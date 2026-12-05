# Publicar com um clique

Data: 2026-12-04. Origem: o usuário quer alterar o amdlemos.com localmente e ver o resultado no
site oficial com um clique. Um PR, duas tarefas/commits. Branch `publicar-um-clique`, sobre `main`.

## Especificação e limites

No editor (`npm run dev`, `/_blocos/`), Publicar valida e grava a página como antes. Se a branch
atual for a do site (`main`) e estiver igual à do `origin`, o servidor faz o commit só do arquivo da
página e o envia, e o workflow de deploy atualiza o site. O cabeçalho mostra o commit e um link para
o site. Nos demais casos, a página fica gravada, e o cabeçalho diz por que não foi ao site e o que
fazer.

Fora deste PR: versão hospedada e gravação pela API do GitHub, login, acompanhar o deploy no
editor, pull automático e publicação de outros arquivos.

## Decisões

- Commit e envio pelo git local, com as credenciais de quem roda o `npm run dev`, e não pela API do
  GitHub: não pede token, e o repositório local continua igual ao remoto. A API fica para a versão
  hospedada.
- Só publica da branch do site, e só se ela estiver igual à do remoto depois de um `fetch`. Assim o
  clique nunca envia outros commits nem precisa de merge; atrás ou à frente do remoto, o editor diz o
  comando a rodar. Em outra branch, Publicar só grava, como antes.
- O commit leva só o arquivo da página (`git commit -- <arquivo>`), mesmo com outras mudanças
  preparadas. Mensagem fixa: `content: atualiza a página <id> pelo editor`.
- Publicar grava antes de tentar o git, para que uma falha no git não perca a edição. O servidor faz
  uma publicação por vez.
- O git roda sem terminal para pedir senha (`GIT_TERMINAL_PROMPT=0`) e com limite de 60 s: sem
  credencial, falha em vez de travar o editor.
- Opção `publish` da integração: `{ remote, branch }`, padrão `origin` e `main`; `false` só grava. O
  link para o site vem do `site` do Astro.
- Agora a API envia ao GitHub, então a proteção foi conferida: a gravação continua aceita só da
  mesma origem, e o Vite 8 recusa um Host de fora (403) antes do middleware do editor, o que barra
  DNS rebinding.

## Itens → tarefa

- Publicar faz o commit e o envio → T1.
- Documentação → T2.

## T1 — Publicar com um clique

Arquivos: `packages/blocos/src/editor/` (`publish.ts`, novo; `integration.ts`; `client.tsx`).

Aceite: check e build passam; o `dist` não muda. Em repositórios descartáveis (remoto bare e dois
clones): fora da branch do site, página sem mudança e branch atrás ou à frente do remoto não
publicam nem fazem commit; o sucesso envia um commit só com a página, deixando fora outro arquivo
preparado; envio recusado e pasta fora do git explicam o motivo. No navegador, fora da `main`:
Publicar grava, diz por que não publicou e não cria commit.

Mensagem de commit: `feat: publica a página no site com um clique`.

## T2 — Documentação

Arquivos: `packages/blocos/README.md`, `sites/amdlemos/CLAUDE.md`, `sites/amdlemos/DESIGN.md`,
`README.md` da raiz.

Aceite: os documentos descrevem o código como ficou.

Mensagem de commit: `docs: documenta a publicação com um clique`.
