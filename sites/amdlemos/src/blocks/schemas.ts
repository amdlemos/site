import { z } from 'astro/zod';
import type { BlockSchemas } from '@amdlemos/blocos/blocks';
import { asciiDividerProps } from '@amdlemos/blocos/ascii/block';

/**
 * Props editáveis de cada tipo de bloco do site. Sem componentes: o content.config.ts importa este
 * arquivo para validar as páginas. O componente de cada tipo fica em components.ts. Cada bloco e
 * cada campo levam o rótulo que o editor mostra (title); multiline pede caixa de texto, e inline
 * deixa editar o texto na própria prévia do editor.
 */

/** Texto visível de uma linha, editável na própria prévia. */
const line = (title: string) => z.string().min(1).meta({ title, inline: true });
/** Texto visível longo: caixa de texto no painel e edição na própria prévia. */
const paragraph = (title: string) => z.string().min(1).meta({ title, multiline: true, inline: true });
/** Título em que cada linha do campo vira uma linha na página (\n no JSON). */
const lines = (title: string) =>
  z.string().min(1).meta({ title, multiline: true, inline: true, description: 'Cada linha do campo vira uma linha do título.' });
/** Texto que não aparece na página (destino de link, texto alternativo, rótulo para leitores de tela): só no painel. */
const hidden = (title: string) => z.string().min(1).meta({ title });
/** Texto longo que não aparece na página, editado em caixa de texto no painel. */
const hiddenParagraph = (title: string) => z.string().min(1).meta({ title, multiline: true });
const link = (title: string) => z.strictObject({ label: line('Texto'), href: hidden('Destino') }).meta({ title });

const hero = z
  .strictObject({
    eyebrow: line('Marcador'),
    title: line('Título (H1)'),
    description: paragraph('Descrição'),
    primary: link('Ação principal'),
    secondary: link('Ação secundária'),
    showcase: z
      .strictObject({
        name: line('Nome do site na barra'),
        desktopAlt: hiddenParagraph('Texto alternativo da captura no computador'),
        mobileAlt: hiddenParagraph('Texto alternativo da captura no celular'),
      })
      .meta({ title: 'Vitrine' }),
  })
  .meta({ title: 'Abertura' });

const serviceOverview = z
  .strictObject({
    label: hiddenParagraph('Descrição da ilustração para leitores de tela'),
    site: z
      .strictObject({
        label: line('Rótulo'),
        title: lines('Título'),
        copy: line('Texto'),
        pages: z
          .array(z.strictObject({ name: line('Nome'), caption: line('Legenda') }).meta({ title: 'Página' }))
          .length(3)
          .meta({ title: 'Páginas' }),
      })
      .meta({ title: 'Painel do site' }),
    local: z
      .strictObject({ label: line('Rótulo'), town: line('Cidade'), region: line('Região'), meta: line('Linha de apoio') })
      .meta({ title: 'Painel de presença local' }),
    contact: z
      .strictObject({
        label: line('Rótulo'),
        title: lines('Título'),
        path: z.tuple([line('Origem'), line('Destino')]).meta({ title: 'Caminho' }),
      })
      .meta({ title: 'Painel de contato' }),
  })
  .meta({ title: 'Visão geral do serviço' });

const services = z
  .strictObject({
    title: line('Título'),
    description: paragraph('Descrição'),
    cards: z
      .array(
        z
          .strictObject({
            id: z
              .string()
              .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
              .meta({ title: 'Âncora', description: 'Minúsculas, números e hífens; vira o endereço #âncora do cartão.' }),
            kind: z.enum(['site', 'local', 'integrations', 'support']).meta({ title: 'Ícone e estilo' }),
            title: line('Título'),
            copy: paragraph('Texto'),
            deliverablesLabel: hidden('Descrição da lista para leitores de tela'),
            deliverables: z.array(line('Entrega')).min(1).meta({ title: 'Entregas' }),
          })
          .meta({ title: 'Cartão' }),
      )
      .min(1)
      .meta({ title: 'Cartões' }),
    products: z.strictObject({ label: line('Rótulo'), status: line('Situação') }).meta({ title: 'Produtos próprios' }),
  })
  .meta({ title: 'Serviços' });

const benefits = z
  .strictObject({
    eyebrow: line('Marcador'),
    title: paragraph('Título'),
    items: z
      .array(z.strictObject({ title: line('Título'), copy: paragraph('Texto') }).meta({ title: 'Benefício' }))
      .min(1)
      .meta({ title: 'Benefícios' }),
  })
  .meta({ title: 'Benefícios' });

const cymhCase = z
  .strictObject({
    eyebrow: line('Marcador'),
    title: line('Título'),
    meta: line('Linha de apoio'),
    description: paragraph('Descrição'),
    resultsTitle: line('Título dos resultados'),
    results: z.array(paragraph('Resultado')).min(1).meta({ title: 'Resultados' }),
    disclaimer: paragraph('Ressalva'),
    linkLabel: line('Texto do link para o site'),
    shots: z
      .strictObject({
        desktopAlt: hiddenParagraph('Texto alternativo da página inicial'),
        servicesAlt: hiddenParagraph('Texto alternativo da página de serviços'),
        mobileAlt: hiddenParagraph('Texto alternativo da versão no celular'),
      })
      .meta({ title: 'Capturas' }),
  })
  .meta({ title: 'Caso CYMH' });

const processSteps = z
  .strictObject({
    eyebrow: line('Marcador'),
    title: paragraph('Título'),
    steps: z
      .array(z.strictObject({ title: line('Título'), copy: paragraph('Texto') }).meta({ title: 'Etapa' }))
      .min(1)
      .meta({ title: 'Etapas' }),
  })
  .meta({ title: 'Como funciona' });

const about = z
  .strictObject({
    eyebrow: line('Marcador'),
    title: line('Título'),
    description: paragraph('Descrição'),
    note: paragraph('Nota'),
    facts: z
      .array(z.strictObject({ term: line('Termo'), value: line('Valor') }).meta({ title: 'Fato' }))
      .meta({ title: 'Fatos' }),
    photoAlt: hiddenParagraph('Texto alternativo da foto'),
  })
  .meta({ title: 'Sobre' });

const faq = z
  .strictObject({
    title: line('Título'),
    description: line('Descrição'),
    questions: z
      .array(z.strictObject({ question: line('Pergunta'), answer: paragraph('Resposta') }).meta({ title: 'Pergunta' }))
      .min(1)
      .meta({ title: 'Perguntas' }),
  })
  .meta({ title: 'Dúvidas' });

const contact = z
  .strictObject({
    title: line('Título'),
    whatsappLabel: line('Texto do botão de WhatsApp'),
    emailLabel: line('Texto antes do e-mail'),
  })
  .meta({ title: 'Contato' });

export const schemas = {
  hero,
  'service-overview': serviceOverview,
  services,
  benefits,
  'cymh-case': cymhCase,
  process: processSteps,
  about,
  'ascii-divider': asciiDividerProps,
  faq,
  contact,
} satisfies BlockSchemas;

/** Props que o componente de um tipo de bloco recebe, já validadas. */
export type BlockProps<K extends keyof typeof schemas> = z.output<(typeof schemas)[K]>;
