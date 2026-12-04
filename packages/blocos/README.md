# @amdlemos/blocos

Componentes Astro reutilizáveis da AMDLEMOS, distribuídos como fonte: o site que instala o pacote compila os arquivos `.astro` e `.ts` que importa. Requer Astro 7 e Node.js 22.12 ou superior.

## Instalação

Neste monorepo, declare a dependência no `package.json` do site e rode `npm install` na raiz:

```json
"@amdlemos/blocos": "^0.1.0"
```

O pacote ainda é privado. A distribuição para outros repositórios, como o cymh-site, é decidida no plano 003.

## Arte em caracteres

```astro
---
import AsciiDivider from '@amdlemos/blocos/ascii/AsciiDivider.astro';
import { catedral } from '@amdlemos/blocos/ascii/arts/catedral';
---
<AsciiDivider art={catedral} size={6}
  labels={['</section>', '<section id="duvidas">']}
  captions={['Maringá · PR', '23°25′ S · 51°56′ O']} />
```

- `AsciiDivider` é uma faixa decorativa com a arte no centro, rótulos dos dois lados da base e legendas abaixo da linha. Props: `art`, `size` (px da fonte, padrão 6, 15% menor no celular), `labels` e `captions` (pares de texto, opcionais).
- `AsciiArt` desenha só a arte. Props: `art`, `size` e `label`; com `label` vira imagem acessível, sem ele é decorativa.
- Uma arte (tipo `AsciiArt` de `@amdlemos/blocos/ascii/art`) tem `rows`, o desenho, e `tones`, o mapa de tons na mesma forma: 1 claro, 2 médio, 3 escuro, `a` destaque. As duas aceitam `String.raw` e são validadas no build. Artes prontas ficam em `@amdlemos/blocos/ascii/arts/<nome>`; hoje há `catedral`.

### Tema

Os componentes funcionam sem configuração. Para usar as cores do site, defina estas variáveis CSS, por exemplo em `:root`:

| Variável | Uso | Padrão |
|---|---|---|
| `--ascii-bg` | fundo da faixa | `#141618` |
| `--ascii-grid` | pontos do fundo | `#2A2D30` |
| `--ascii-line` | linha sob a arte | `#4A4F54` |
| `--ascii-muted` | rótulos e legendas | `#9CA19A` |
| `--ascii-tone-1` | tom claro | `#F3F4F1` |
| `--ascii-tone-2` | tom médio | `#9CA19A` |
| `--ascii-tone-3` | tom escuro | `#4A4F54` |
| `--ascii-accent` | destaque | `#3FB58A` |
| `--ascii-font` | fonte monoespaçada | `ui-monospace, 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace` |
| `--ascii-gutter` | margens laterais | `24px` |

### Gerador

`npx ascii-art <foto> [opções]` (neste monorepo, `npm run ascii-art -- <foto> [opções]`) cria uma arte a partir de uma foto: grava o arquivo `.ts` e, com `--preview`, uma prévia em HTML. O assunto vem de uma máscara (`--mask`), da transparência de um PNG recortado ou da cor do fundo (`--bg`). Veja todas as opções com `--help`. O gerador usa o `sharp`, que o Astro já instala; se faltar, `npm install --save-dev sharp`.
