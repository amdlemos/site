# AMDLEMOS — identidade e composição da home

## Referência preservada

AMDLEMOS — identidade e home.html (621854 bytes), SHA-256 eab3f75a010d2a24a595be3d7f4aee128aa624afd5ab3817745d78e4e089ec43, permanece intacto, somente para consulta. A inspeção original percorreu o manifesto raiz, os três bundles gzip/base64, seus templates e recursos incorporados; a galeria de pranchas e seu runtime não são elementos da marca.

A prancha Identidade — marca, cor, tipo mede 1440 × 1720; Home — desktop, 1440 × 5600; Home — mobile, 390 × 8000 no iframe externo. O wrapper mobile interno de 390 × 9200 importa a composição de desktop com flex-wrap e auto-fit. A home atual tem altura natural. React, preview, iframes, estilos do editor e fontes remotas pertencem à infraestrutura do artefato e não foram incorporados ao site.

A primeira implementação reproduzia a composição do artefato. O usuário autorizou uma nova apresentação: “Siga no padrão filament mantendo nossa identidade de cores”. A referência de identidade continua vinculante; a composição antiga deixa de ser o alvo de reprodução.

## Marca, paleta e fonte

Wordmark amdlemos em minúsculas, Instrument Sans, peso CSS 700. O ponto é quadrado, verde, com 7 px no header e 8 px no footer. A home mantém entreletra −4,5%, tamanho de 26 px no header e 30 px no footer. Sobre escuro usa verde claro. Brand.astro continua suportando a extensão sites, sem introduzi-la na assinatura da home. Treinamentos e outros produtos citados no artefato não comprovam disponibilidade.

Os tokens de cor permanecem iguais: Verde Maringá #0A6B4B; grafite #141618; grafite médio #4A4F54; linhas #E3E4E0; papel #FAFAF8; verde claro #3FB58A somente sobre escuro. Apoios: branco #FFFFFF, superfície #F0F1ED, texto escuro #F3F4F1, secundários escuros #9CA19A e #C9CCC5, traçado #D3D6CF e #B9BDB4, divisória escura #2A2D30.

Instrument Sans é a única família de texto; a janela de código do hero e o separador da Catedral usam a fonte monoespaçada do sistema, sem download. O WOFF2 Latin local de 30092 bytes é a fonte incorporada original, identificada como Regular sem eixo variável; o original declara o mesmo arquivo para 400, 500, 600 e 700. Preservamos arquivo e faixa CSS, sem download silencioso. Corpo 17 px/1,55; descrições 15–21 px; labels 12–14 px em peso 600. Títulos usam peso 600 e tracking fechado. Os tokens de escala de H1/H2 continuam iguais; o hero usa escala local clamp(40 px, 4,4vw, 60 px), line-height 1,04 e título grafite.

O favicon deriva do ícone de 64 px da prancha. A imagem social raster permanece pendente: socialImage aceita um arquivo local real, e nenhum SVG é anunciado como imagem de card.

## Composição atual

A inspiração é a apresentação pública atual de [Filament](https://filamentphp.com/): promessa central, demonstração visual e catálogo de capacidades. Essa lógica é adaptada a uma empresa que cria sites, integrações e produtos de software para pequenos negócios de Maringá; a página não apresenta frameworks ao cliente. Não copiamos ativos, logotipo, mascote, fontes, paleta, textos ou estatísticas da Filament.

A sequência atual é header; Hero; ServiceOverview; serviços; benefícios; caso CYMH; processo; sobre; separador da Catedral; FAQ; contato; footer. ServiceOverview é uma representação reutilizável do site institucional, presença local e contato, com estilos próprios e sem dependência do Hero. Header, serviços e demais seções conservam seu conteúdo e seus estilos.

O hero tem texto à esquerda e vitrine à direita. O texto traz o marcador “Sites e sistemas · Maringá · PR”, o H1, a descrição de sites institucionais para Maringá e região, sem garantia de resultado, e as duas ações. A vitrine sobrepõe três camadas: ao fundo, uma janela grafite com o trecho real do próprio Hero.tsx; na frente, a página inicial da CYMH num navegador e no celular. Verde aparece no marcador, na ação principal e na linha destacada do código.

A representação estática permanece intacta: um módulo grafite representa a estrutura do site, um módulo mostra o traçado local e outro representa o caminho de contato. Paths, círculos, ponto quadrado, textos, cores e geometria interna permanecem iguais na extração para ServiceOverview. A legenda visível foi removida; o figure conserva uma descrição acessível. Os quatro links de capacidades também foram removidos porque repetiam as quatro entregas da seção de serviços imediatamente seguinte. Não há conteúdo ou ação entre ServiceOverview e serviços.

Serviços usam uma grade de doze colunas no desktop, com módulos 7/5 na primeira linha e 5/7 na segunda. Cada entrega tem título, descrição, ícone vetorial simples e uma lista de escopo. O módulo de suporte usa grafite; os demais usam branco, papel e superfície. Produtos próprios continuam em uma faixa separada, explicitamente planejados e com detalhes pendentes.

Benefícios usam uma introdução editorial lateral e quatro itens em grade 2 × 2 no desktop. Os números são apenas marcadores de ordem, não métricas. Texto comercial e intenção são preservados; as mudanças locais de texto no hero e SEO evitam apresentar descoberta em busca como garantia.

## Três variações anteriores para o topo do hero (superadas)

Este registro pertence à revisão anterior. A faixa editorial descrita acima substitui a proposta B; as três variações não são opções ativas nem alvo desta revisão.

As três propostas usam o mesmo título e descrição, a mesma paleta e os mesmos destinos. Os wireframes comparam apenas o topo; a vitrine inferior aprovada é comum a todas.

A — editorial centralizada: título grafite menor, copy curta e ações agrupadas, com menos espaço antes da vitrine. Dá mais contenção à tipografia, mas conserva o eixo central que motivou a revisão.

```text
          label local
       título em duas linhas
           descrição
         CTA + caso real
[          vitrine aprovada          ]
```

B — assimétrica em grade: label sobre a composição, título à esquerda e copy/ações à direita. Recuos e colunas 1,3/1 acompanham o módulo do site e a coluna local/contato. Foi escolhida na revisão anterior: criava hierarquia e conecta texto à demonstração com a geometria existente, sem acrescentar outra superfície.

```text
─────────────────────────────────────
 label local
 título em duas linhas | descrição
                       | CTA + caso
[ módulo do site       | local/contato ]
```

C — mais integrada: título em faixa larga à esquerda, copy e ações numa segunda faixa, visualmente encostadas à vitrine com o mesmo fundo claro. Aproxima texto e gráfico como um conjunto único; não foi escolhida porque a moldura conjunta daria mais peso ao painel e reduziria a distinção entre proposta e representação dos serviços.

```text
┌ label + título em faixa larga ──────┐
│ descrição             | CTA + caso │
└─────────────────────────────────────┘
[          vitrine aprovada          ]
```

A revisão atual limita-se à introdução editorial, à extração de ServiceOverview e ao espaçamento externo. Header, composição interna da representação, serviços, cards, superfícies e demais seções continuam aprovados e preservados. As variações anteriores ficam apenas como histórico; não adicionam variantes, controles ou JavaScript à página.

## Geometria, superfícies e ações

O limite de conteúdo continua 1240 px, antes dos gutters clamp(20 px, 5vw, 64 px). Não há reset global border-box: a geometria das seções preservadas continua igual. Box-sizing border-box fica restrito à vitrine, seus elementos internos, cards de serviços e itens de benefícios.

O espaçamento de seções continua clamp(56 px, 7vw, 112 px). A composição usa gaps de 16 px para módulos, 24 px entre linhas editoriais do hero, 28 px até ServiceOverview e 32–48 px antes da seção de serviços. A vitrine tem raio de 24 px e módulos de 16 px, com bordas finas e sem sombras adicionais; essas superfícies substituem as antigas linhas de serviços. Só as telas sobrepostas do hero têm sombra, para separar as camadas. Ações mantêm o raio original de 3 px. Não há foto de banco nem imagem gerada; o único dispositivo desenhado é o celular do hero, uma borda grafite em volta de uma captura real.

Links do hero e header continuam destinos reais da mesma página. O foco mantém outline de 3 px: verde sobre claro, verde claro no caso/footer, branco no contato verde. O contato final continua desativado com aviso enquanto não há WhatsApp confirmado; com número real, renderiza link. Os diagramas não recebem tabindex, links ou aparência de ações clicáveis.

## Regras responsivas

Em 390 px, o conteúdo tem gutters de 20 px. Hero, ServiceOverview, serviços e benefícios ficam em coluna única; título, descrição e ações do hero se alinham à esquerda. Metadados e ações quebram naturalmente; os links de ações mantêm alvos de pelo menos 44 px. A estrutura esquemática do site conserva três pequenos blocos com minmax(0, 1fr), textos curtos e altura natural. O traçado é decorativo e pode ser recortado dentro de seu módulo, sem cortar texto.

A partir de 48rem (768 px), ServiceOverview passa a duas colunas, com o site ocupando duas linhas e os módulos local/contato na coluna direita. Serviços passam à grade 7/5 e 5/7; os benefícios têm duas colunas. Abaixo de 64rem, a vitrine do hero vem depois das ações, com até 600 px de largura. A partir de 64rem (1024 px), o hero passa a colunas 1/1,1 com gap de 56 px e a introdução de benefícios fica ao lado da grade. Em 1440 px, o H1 chega a 60 px. Nenhum bloco recebe altura fixa para texto; min-width: 0 e minmax(0, ...) permitem reflow.

As demais seções continuam usando suas bases flex e auto-fit originais, incluindo o header sem menu hambúrguer. O caso CYMH conserva duas capturas menores lado a lado. Em telas largas, o conteúdo para em 1240 px. A ordem visual acompanha a ordem do HTML. Redução de movimento mantém scroll sem animação e desliga animações/transições.

## Conteúdo, limites e verificação

Não inventamos resultados, estatísticas, ranking, preço, prazo, endereço, contato, CNPJ, depoimento ou disponibilidade de produto. O caso CYMH fica fora desta mudança, inclusive seus placeholders de capturas e evidências pendentes. Foto de Maringá e imagem social também continuam pendentes. Os dados confirmáveis permanecem em site.ts e o estado inicial conserva noindex, contato vazio e sitemap sem URL.

A página tem landmarks, um H1, skip link, foco visível, FAQ em details/summary e dados estruturados Organization. O HTML é estático; application/ld+json é apenas dados. Não há hidratação, JavaScript de interface, dependência nova, formulário operacional, backend, CMS, blog, analytics ou deploy.

Validar com npm run check, npm run build e git diff --check. Conferir a composição atual em 390, 768, 1024, 1440 e 1920 px, altura natural, overflow, teclado e destinos internos. Comparar a identidade com o artefato, e a hierarquia visual com a referência pública da Filament. Build/check são executáveis com as dependências instaladas; a inspeção visual em navegador continua pendente se o ambiente bloquear HTTP/Chromium. Não declarar essa inspeção aprovada a partir de leitura de CSS.

## Dados confirmados e pendências ocultas

A seção Sobre usa uma foto própria de Maringá (praça arborizada, recorte 5:4, sem metadados). O e-mail público é contato@amdlemos.com. CNPJ, endereço e telefone ficam ocultos enquanto vazios em site.ts, até existirem endereço fiscal e número exclusivos da empresa, para não expor dados pessoais. Não há depoimento da CYMH, por isso o bloco foi removido. Os resultados do caso foram confirmados pelo responsável e podem receber uma análise mais detalhada depois. Estas decisões substituem as pendências citadas acima.

## Hero com código e telas reais; Catedral como separador

A ilustração vetorial do hero saiu: foi considerada genérica, e as rodadas só tipográficas pareceram fracas. As referências desta revisão foram aws.amazon.com, pelo impacto visual, e laravel.com/php, /go e /rust, pela faixa de código; nada foi copiado delas. O hero passa a mostrar material verdadeiro: código e telas de um site entregue.

O marcador “Sites e sistemas” foi aprovado pelo responsável, para deixar claro que a empresa faz sites e sistemas; serviços e produtos continuam descritos como estão.

A janela de código lê o próprio Hero.tsx no build e mostra o trecho da introdução até as ações, com os números de linha reais. Desde que o texto da home passou para home.json, cada expressão do trecho, como {title}, é trocada pelo valor da prop, e className aparece como class: a janela mostra a marcação que a página recebe, sem cópia para manter. Ela é decorativa e fica fora da árvore de acessibilidade; as duas capturas têm texto alternativo. As capturas são as mesmas do caso CYMH. A sombra e a borda de celular são exceção autorizada à regra de superfícies sem sombra e sem mockup, restrita ao hero.

O separador da Catedral fica entre Sobre e Dúvidas porque as duas seções são claras em todas as larguras. Antes de Sobre ele se fundiria ao último passo grafite do processo no celular, e perto do caso CYMH se perderia no fundo escuro. `</section>` e `<section id="duvidas">` marcam a passagem entre as seções. A faixa inteira é decorativa.

## Arte em caracteres reutilizável

O separador é o componente AsciiDivider, do pacote @amdlemos/blocos (packages/blocos/src/ascii), que recebe uma arte como dado. AsciiArt desenha a arte sozinho e pode ser usado fora da faixa. O pacote foi pensado para servir a outros projetos: as cores e a fonte vêm de variáveis --ascii-*, com valores padrão próprios, e o global.css só as liga aos tokens daqui. Cada arte é um arquivo em arts/ com o desenho e o mapa de tons (claro, médio, escuro e destaque) escritos como texto, validados no build.

A primeira versão da Catedral, um recorte da foto pela cor da fachada, perdia a cruz e a base e parecia uma árvore de texto. A atual parte da geometria medida na mesma foto própria, simetrizada no eixo da torre: cruz em verde, cone com o texto do H1, anel perfurado em dois-pontos e a coroa de pregas desenhada com barras e treliça vertical. São 34 linhas em fonte de 6 px no desktop e 5,1 px no celular, e a faixa fica com cerca de 280 px e 240 px de altura. Abaixo de 23rem os rótulos de código somem para não cortar.

Novas artes podem sair de fotos com o executável ascii-art do pacote (npm run ascii-art na raiz), que roda fora do site e não entra no build. O assunto vem de uma máscara, da transparência ou da cor do fundo. A arte pode ser preenchida com uma rampa de densidade ou com um texto corrido, e ter contorno e regiões de destaque. O contorno escolhe entre - / | \ pelo ângulo de cada glifo na célula de 0,6 × 1,1. O script usa o sharp que o Astro já instala, sem dependência nova. Recorte automático de foto rende menos que geometria desenhada, como mostrou a primeira Catedral: para uma arte de destaque, prefira uma máscara limpa ou um PNG recortado.

## Home montada por blocos

A home passou a ser desenhada a partir de src/content/pages/home.json, uma lista ordenada de blocos com tipo e props, validada no build. Os textos saíram dos componentes para o JSON, para que escolher, ordenar e editar seções vire edição de dados e, depois, trabalho de um editor. A página publicada não mudou, salvo os números de linha da janela do hero, que acompanham a nova posição do trecho no arquivo. Os dados do negócio continuam em site.ts, e cabeçalho e rodapé continuam no layout, como moldura da página.

## Blocos em React

Os blocos da home e a arte em caracteres passaram a ser componentes React, para que o editor visual desenhe a prévia com os mesmos componentes do site, sem uma segunda versão de cada bloco. O Astro continua gerando o HTML no build: a página não recebe JavaScript, e a integração do React fica de fora, porque publicaria o runtime mesmo sem uso. A página publicada não mudou, salvo a janela do hero, que mostra Hero.tsx com os números de linha desse arquivo. Os títulos de duas linhas da visão geral quebram por white-space: pre-line, não por <br>, para o texto chegar inteiro ao elemento.

## Editor com Puck

O editor de blocos passou a ser o Puck. O texto é editado na própria prévia, que usa os componentes e o CSS do site e acompanha cada tecla; destinos de links, textos alternativos e âncoras ficam no painel. A interface anterior, com formulários à esquerda e a prévia recarregada ao salvar, foi descartada depois de testada. Na prévia, as respostas das Dúvidas ficam abertas para edição, e a janela de código da Abertura acompanha o texto digitado; a página publicada não muda.

## Publicar com um clique

Na `main`, Publicar faz o commit da página e o envia ao GitHub, e o deploy atualiza o amdlemos.com em cerca de um minuto. O commit leva só o arquivo da página, e o editor só publica com a `main` igual à do GitHub; fora disso, grava a página e diz o que fazer. Em outra branch, o editor só grava, o que serve para testar sem publicar.
