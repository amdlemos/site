# @amdlemos/blocos

Componentes reutilizáveis dos sites Astro da AMDLEMOS, distribuídos como fonte: o site que instala o pacote compila os arquivos `.astro`, `.ts` e `.tsx` que importa. Blocos e arte em caracteres são componentes React que viram HTML no build, sem JavaScript na página. Requer Astro 7, React 19 e Node.js 22.12 ou superior.

## Instalação

Neste monorepo, declare as dependências no `package.json` do site e rode `npm install` na raiz:

```json
"@amdlemos/blocos": "^0.1.0",
"react": "^19.3.1",
"react-dom": "^19.3.1"
```

O site compila JSX com o runtime do React: no `tsconfig.json`, `"jsx": "react-jsx"` e `"jsxImportSource": "react"`. A integração `@astrojs/react` não é necessária, porque nada é hidratado; com ela, o build publicaria o runtime do React mesmo sem uso.

O pacote ainda é privado. A distribuição para outros repositórios, como o cymh-site, fica para um plano futuro.

## Páginas por blocos

Uma página é uma lista ordenada de blocos `{ "type": ..., "props": ... }`. O pacote traz o contrato; a lista de blocos é de cada site.

- `@amdlemos/blocos/blocks`: `pageSchema(schemas)` monta o schema de uma página a partir do schema zod (`astro/zod`) das props de cada tipo de bloco. Tipo desconhecido, prop inválida ou chave a mais param o build citando o campo, como `blocks.3.props.title`. `BlockComponents<typeof schemas>` tipa o mapa de componentes React: o `astro check` acusa tipo sem componente e props que não servem ao componente.
- `@amdlemos/blocos/blocks/Blocks.astro` desenha os blocos de uma página, na ordem, com o componente de cada tipo, como HTML estático (`renderToStaticMarkup`). O CSS que um componente importa entra na página pelo Astro. O React põe um `<link rel="preload">` antes de cada imagem sem `loading="lazy"`; o `Blocks.astro` tira esses links.

Guarde os schemas num módulo sem componentes, porque o `content.config.ts` o importa, e ligue os componentes noutro. Use `z.strictObject` nas props, para que uma chave errada no JSON pare o build em vez de sumir. Rode `astro dev` e `astro build` com `--force`: o Astro só revalida as páginas em cache quando o `content.config.ts` muda, e uma mudança nos schemas passaria despercebida no build local. No `dev`, o `--force` também substitui um servidor do site que já esteja no ar.

Cada componente é uma função React que recebe as props do bloco. Ele só roda no build: estado, efeitos e eventos não chegam à página.

```ts
// src/blocks/schemas.ts
import { z } from 'astro/zod';
import type { BlockSchemas } from '@amdlemos/blocos/blocks';
import { asciiDividerProps } from '@amdlemos/blocos/ascii/block';

export const schemas = {
  hero: z.strictObject({ title: z.string().min(1).meta({ title: 'Título' }) }).meta({ title: 'Abertura' }),
  'ascii-divider': asciiDividerProps,
} satisfies BlockSchemas;
```

```ts
// src/blocks/components.ts
import type { BlockComponents } from '@amdlemos/blocos/blocks';
import AsciiDividerBlock from '@amdlemos/blocos/ascii/AsciiDividerBlock';
import Hero from '../components/Hero';
import type { schemas } from './schemas';

export const components: BlockComponents<typeof schemas> = { hero: Hero, 'ascii-divider': AsciiDividerBlock };
```

```ts
// src/content.config.ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { pageSchema } from '@amdlemos/blocos/blocks';
import { schemas } from './blocks/schemas';

const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages' }),
  schema: pageSchema(schemas),
});

export const collections = { pages };
```

```astro
---
// src/pages/index.astro
import { getEntry } from 'astro:content';
import Blocks from '@amdlemos/blocos/blocks/Blocks.astro';
import { components } from '../blocks/components';

const page = await getEntry('pages', 'home');
---
{page && <Blocks components={components} blocks={page.data.blocks} />}
```

## Editor

`@amdlemos/blocos/editor` é uma integração Astro que abre, no servidor de desenvolvimento, o editor das páginas em `/_blocos/`, feito com o [Puck](https://puckeditor.com). A prévia desenha os blocos com os componentes e o CSS do próprio site; o texto visível é editado ali mesmo, e os demais campos no painel. Blocos entram pela lista e podem ser arrastados, duplicados e excluídos. Publicar valida com o mesmo `pageSchema` da coleção e grava o JSON da página; antes disso, nada é gravado. Na branch do site, Publicar também faz o commit da página e o envia ao GitHub, e o deploy atualiza o site. Nada do editor entra no build, e o site não precisa da integração `@astrojs/react`.

```ts
// astro.config.ts
import { defineConfig } from 'astro/config';
import blocksEditor from '@amdlemos/blocos/editor';

export default defineConfig({
  integrations: [blocksEditor()],
});
```

- Opções: `schemas`, o módulo que exporta `schemas` (padrão `/src/blocks/schemas.ts`); `components`, o que exporta `components` (padrão `/src/blocks/components.ts`); `styles`, as folhas de estilo globais do site, aplicadas só à prévia (padrão `['/src/styles/global.css']`); `pages`, a pasta das páginas (padrão `src/content/pages`); e `publish`, o remoto e a branch para onde Publicar envia a página (padrão `{ remote: 'origin', branch: 'main' }`; `false` só grava). Cada `<id>.json` da pasta, com id em minúsculas, números e hífens, é uma página do editor: abra `/_blocos/?pagina=<id>` ou troque no cabeçalho; sem `pagina`, abre `home`.
- Os campos saem do JSON Schema que o zod gera das props. Dê a cada bloco e a cada campo um rótulo com `.meta({ title: '...' })`. `multiline: true` pede caixa de texto, `description` vira a dica do rótulo e `inline: true` deixa editar o texto na própria prévia. Sem `title`, o editor mostra o nome da chave.
- Marque com `inline` só texto que aparece na página. Na prévia, o componente recebe um elemento editável no lugar desse texto, o que quebraria um atributo (`alt`, `href`, `aria-label`) ou uma conta. Quem precisa do texto o lê de `useBlockEditing()`, de `@amdlemos/blocos/blocks/editing`: no editor, o hook devolve as props como estão no JSON; fora dele, `null`. O mesmo hook ajusta o bloco à edição, como deixar um `<details>` aberto.
- As props do JSON são as props do componente: os schemas dos blocos não usam `.transform`, porque a prévia roda no navegador, sem o zod. Uma conversão, como a do nome da arte no desenho, fica no componente.
- Publicar grava a página formatada com `JSON.stringify(página, null, 2)`. Erros de validação aparecem no cabeçalho, com o caminho em rótulos. Logo depois de publicar, o editor dispensa a recarga que o Astro manda às páginas abertas.
- Na branch do site, Publicar também faz o commit só do arquivo da página (`content: atualiza a página <id> pelo editor`) e o envia ao remoto, com o git e as credenciais de quem roda o `astro dev`. O deploy do site faz o resto, e o cabeçalho mostra o commit e um link para o `site` do Astro. Só publica com a branch igual à do remoto, para nunca enviar outros commits. Em outra branch, ou com a branch atrás ou à frente do remoto, a página fica gravada e o cabeçalho diz por quê.
- A API só aceita gravação em JSON vinda da própria origem do servidor de desenvolvimento.
- Fora da branch do site, o editor só grava o arquivo; o JSON é revisado e versionado como qualquer outra mudança.

## Arte em caracteres

```tsx
import AsciiDivider from '@amdlemos/blocos/ascii/AsciiDivider';
import { catedral } from '@amdlemos/blocos/ascii/arts/catedral';

<AsciiDivider art={catedral} size={6}
  labels={['</section>', '<section id="duvidas">']}
  captions={['Maringá · PR', '23°25′ S · 51°56′ O']} />
```

- Os componentes são React: use-os como bloco de página ou dentro de outro componente React. Um template `.astro` só os desenha com a integração `@astrojs/react`.
- `AsciiDivider` é uma faixa decorativa com a arte no centro, rótulos dos dois lados da base e legendas abaixo da linha. Props: `art`, `size` (px da fonte, padrão 6, 15% menor no celular), `labels` e `captions` (pares de texto, opcionais).
- `AsciiArt` desenha só a arte. Props: `art`, `size` e `label`; com `label` vira imagem acessível, sem ele é decorativa.
- Como bloco de página, use `asciiDividerProps`, de `@amdlemos/blocos/ascii/block`, com o componente `AsciiDividerBlock`, de `@amdlemos/blocos/ascii/AsciiDividerBlock`. No JSON a arte vem pelo nome (`"art": "catedral"`), e o componente a troca pelo desenho; as demais props são `size`, `labels` e `captions`, e rótulos e legendas são editáveis na própria prévia.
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
