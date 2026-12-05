# Site da CYMH no monorepo

Data: 2026-12-05. Origem: o usuário decidiu trazer o site da CYMH para o monorepo, com a fonte em
`sites/cymhseguros`, e manter o repositório do cliente como dono do domínio. O primeiro passo é o
site como está, publicado pelo novo caminho com resultado idêntico; blocos e editor ficam para
depois. Um PR, três tarefas/commits. Branch `cymhseguros-no-monorepo`, sobre `main`. Depois dele vem
o plano 007, um PR em `cymhseguros/cymh-site`; o registro dele fica aqui, junto dos demais.

## Especificação e limites

`sites/cymhseguros` é a cópia da `main` de `cymhseguros/cymh-site` (commit 24ef2e6). O build do
monorepo é igual, arquivo por arquivo, ao build daquele commit, que é o que está no ar. Um workflow
builda o site a cada mudança dele e avisa o repositório do cliente, que builda o mesmo commit e o
publica pelo GitHub Pages dele. Até o plano 007, esse aviso não tem efeito.

Fora deste PR: blocos e editor na CYMH, mudanças de conteúdo ou de visual, o workflow do
repositório do cliente (plano 007) e qualquer configuração de domínio ou do Pages.

## Decisões

- Cópia por `git archive` da `main` do cliente, sem o histórico, que continua no repositório dele.
  Ficam de fora o workflow, o `.gitignore` e o lockfile, porque o do monorepo é o único; arquivos
  não versionados no checkout do cliente também não vêm.
- O pacote passa a se chamar `@amdlemos/site-cymhseguros`, com as dependências como estavam. Na
  raiz, `dev:cymhseguros`, `build:cymhseguros` e `preview:cymhseguros`; o `check` inclui o site.
- O repositório do cliente continua dono do domínio, do Pages e do ambiente `github-pages`; lá, só
  o workflow muda (plano 007). O monorepo avisa por `repository_dispatch` com o commit, e o cliente
  faz checkout desse commit de `amdlemos/site`, que é público, builda e publica. Assim, o site
  publicado é sempre o de um commit da `main` do monorepo.
- O aviso usa o segredo `CYMH_DEPLOY_TOKEN`: um token fine-grained da conta cymhseguros, só do
  repositório `cymh-site`, com Contents de leitura e escrita, como a API de dispatch exige. Sem o
  segredo, o workflow builda e avisa que não despachou, em vez de falhar.
- O workflow da CYMH roda com mudanças no site, no lockfile ou nele mesmo. O pacote entra nessa
  lista quando a CYMH passar a usá-lo. O deploy do amdlemos.com ignora mudanças que sejam só do
  site da CYMH.

## Itens → tarefa

- Fonte do site no monorepo, com build idêntico → T1.
- Workflow que builda e avisa o cliente; o deploy do amdlemos.com ignora o site da CYMH → T2.
- Documentação → T3.

## T1 — Site da CYMH no monorepo

Arquivos: `sites/cymhseguros/` (cópia de `astro.config.mjs`, `package.json`, `public/`, `src/` e
`tsconfig.json`), `package.json` da raiz, `package-lock.json`.

Aceite: o check passa, já com o site da CYMH; o `dist` da CYMH é igual, arquivo por arquivo, ao
build da `main` do cliente, que é igual ao que está no ar; o build do amdlemos.com não muda.

Mensagem de commit: `feat: traz o site da CYMH para o monorepo`.

## T2 — Deploy da CYMH pelo monorepo

Arquivos: `.github/workflows/deploy-cymhseguros.yml` (novo), `.github/workflows/deploy.yml`.

Aceite: os YAML são válidos. O novo workflow roda no push à `main` com mudanças no site, no lockfile
ou nele mesmo, e por disparo manual; instala, valida e builda o site; despacha `deploy` com o
commit, ou avisa se faltar o segredo.

Mensagem de commit: `ci: builda o site da CYMH e avisa o repositório do domínio`.

## T3 — Documentação

Arquivos: `README.md` e `CLAUDE.md` da raiz, `sites/cymhseguros/README.md` (novo).

Aceite: os documentos descrevem o site da CYMH, os comandos e o caminho do deploy.

Mensagem de commit: `docs: documenta o site da CYMH no monorepo`.
