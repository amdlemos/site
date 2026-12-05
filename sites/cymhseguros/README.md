# cymhseguros.com.br

Site da CYMH Corretora de Seguros, de Maringá (PR), cliente da AMDLEMOS. É um site Astro estático com quatro páginas: `index`, `servicos`, `nossa-historia` e `consorcio-paroquia`.

Veio da `main` de [cymhseguros/cymh-site](https://github.com/cymhseguros/cymh-site), no commit 24ef2e6, com saída idêntica; o histórico anterior está lá.

## Comandos

Na raiz do monorepo: `npm run dev:cymhseguros`, `npm run build:cymhseguros` (gera `sites/cymhseguros/dist/`) e `npm run preview:cymhseguros`. O `npm run check` da raiz inclui este site.

## Publicação

O repositório do cliente continua dono do domínio e do GitHub Pages. A cada mudança deste site na `main`, `.github/workflows/deploy-cymhseguros.yml` valida e builda o site e avisa aquele repositório por `repository_dispatch`, com o commit; o workflow de lá builda esse commit e o publica. O aviso usa o segredo `CYMH_DEPLOY_TOKEN`: um token da conta cymhseguros só para o repositório `cymh-site`, com escrita em Contents. Sem ele, o build é validado, mas o site no ar não muda.

## Regras

- As URLs publicadas terminam em `.html` (`build.format: 'file'`), e o HTML sai como foi escrito (`compressHTML: false`). Mantenha as duas opções, para não mudar endereços nem a saída.
- Conteúdo e visual só mudam a pedido do cliente. Os blocos e o editor ainda não chegaram a este site.
