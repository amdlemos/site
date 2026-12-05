# Deploy da CYMH a partir do monorepo

Data: 2026-12-05. PR em `cymhseguros/cymh-site`, branch `deploy-pelo-monorepo`, sobre `main`.
Depende do plano 006 integrado em `amdlemos/site` e do segredo `CYMH_DEPLOY_TOKEN` criado lá. Por
regra do usuário, neste repositório o Claude não faz commit nem push: deixa as mudanças preparadas e
entrega a mensagem.

## Especificação e limites

O workflow do repositório passa a buildar `sites/cymhseguros` de `amdlemos/site`: o commit que veio
no `repository_dispatch`, ou a `main` num push ou num disparo manual. A publicação no Pages continua
como antes. A fonte antiga sai, e um README aponta para o monorepo. Domínio, Pages, ambiente
`github-pages` e `CNAME` não mudam, e o site no ar continua idêntico.

## Decisões

- O build usa as mesmas actions do deploy do amdlemos.com (checkout, setup-node 22 com cache,
  upload-pages-artifact e deploy-pages), já testadas juntas. Elas substituem o `withastro/action`,
  que só builda a raiz do repositório.
- A fonte antiga é removida para que exista um só lugar de edição; o histórico fica no git. O
  `.gitignore` fica, para o checkout local não mostrar `dist/` e `node_modules/` antigos, e passa a
  ignorar `.env`: o token do deploy foi salvo num `.env` local, e o repositório é público.
- `concurrency` e permissões como estavam. A mensagem de commit segue o estilo do repositório, sem
  prefixo.

## T1 — Deploy a partir do monorepo

Arquivos: `.github/workflows/deploy.yml`, `.gitignore`, `README.md` (novo); removidos `astro.config.mjs`,
`package.json`, `package-lock.json`, `public/`, `src/` e `tsconfig.json`.

Aceite: YAML válido. Depois do merge, o deploy roda e as quatro páginas no ar são iguais às de
antes. Um disparo manual do workflow da CYMH no monorepo publica de novo, pelo dispatch.

Mensagem de commit: `Publica o site a partir do monorepo da AMDLEMOS`.
