import { z } from 'astro/zod';
import type { BlockSchemas } from '@amdlemos/blocos/blocks';
import { asciiDividerProps } from '@amdlemos/blocos/ascii/block';

/**
 * Props editáveis de cada tipo de bloco do site. Sem componentes: o content.config.ts importa este
 * arquivo para validar as páginas. O componente de cada tipo fica em components.ts.
 */

/** Texto obrigatório. Em títulos, \n quebra a linha. */
const text = z.string().min(1);
const link = z.strictObject({ label: text, href: text });

const hero = z.strictObject({
  eyebrow: text,
  title: text,
  description: text,
  primary: link,
  secondary: link,
  showcase: z.strictObject({ name: text, desktopAlt: text, mobileAlt: text }),
});

const serviceOverview = z.strictObject({
  label: text,
  site: z.strictObject({
    label: text,
    title: text,
    copy: text,
    pages: z.array(z.strictObject({ name: text, caption: text })).length(3),
  }),
  local: z.strictObject({ label: text, town: text, region: text, meta: text }),
  contact: z.strictObject({ label: text, title: text, path: z.tuple([text, text]) }),
});

const services = z.strictObject({
  title: text,
  description: text,
  cards: z
    .array(
      z.strictObject({
        id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
        kind: z.enum(['site', 'local', 'integrations', 'support']),
        title: text,
        copy: text,
        deliverablesLabel: text,
        deliverables: z.array(text).min(1),
      }),
    )
    .min(1),
  products: z.strictObject({ label: text, status: text }),
});

const benefits = z.strictObject({
  eyebrow: text,
  title: text,
  items: z.array(z.strictObject({ title: text, copy: text })).min(1),
});

const cymhCase = z.strictObject({
  eyebrow: text,
  title: text,
  meta: text,
  description: text,
  resultsTitle: text,
  results: z.array(text).min(1),
  disclaimer: text,
  linkLabel: text,
  shots: z.strictObject({ desktopAlt: text, servicesAlt: text, mobileAlt: text }),
});

const processSteps = z.strictObject({
  eyebrow: text,
  title: text,
  steps: z.array(z.strictObject({ title: text, copy: text })).min(1),
});

const about = z.strictObject({
  eyebrow: text,
  title: text,
  description: text,
  note: text,
  facts: z.array(z.strictObject({ term: text, value: text })),
  photoAlt: text,
});

const faq = z.strictObject({
  title: text,
  description: text,
  questions: z.array(z.strictObject({ question: text, answer: text })).min(1),
});

const contact = z.strictObject({ title: text, whatsappLabel: text, emailLabel: text });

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
