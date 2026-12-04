import { z } from 'astro/zod';
import type { BlockSchemas } from '@amdlemos/blocos/blocks';
import { asciiDividerProps } from '@amdlemos/blocos/ascii/block';

/**
 * Props editáveis de cada tipo de bloco do site. Sem componentes: o content.config.ts importa este
 * arquivo para validar as páginas. O componente de cada tipo fica em components.ts.
 */
export const schemas = {
  hero: z.strictObject({}),
  'service-overview': z.strictObject({}),
  services: z.strictObject({}),
  benefits: z.strictObject({}),
  'cymh-case': z.strictObject({}),
  process: z.strictObject({}),
  about: z.strictObject({}),
  'ascii-divider': asciiDividerProps,
  faq: z.strictObject({}),
  contact: z.strictObject({}),
} satisfies BlockSchemas;
