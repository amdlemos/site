import { z } from 'astro/zod';
import type { ReactNode } from 'react';

/**
 * Contrato de blocos. Uma página é uma lista ordenada de blocos { type, props }. Cada site declara o
 * schema zod das props de cada tipo de bloco num módulo sem componentes, porque o content.config.ts
 * o importa, e liga cada tipo ao seu componente React num mapa à parte, tipado com BlockComponents.
 */

/** Schema das props de cada tipo de bloco, pelo nome do tipo. */
export type BlockSchemas = Record<string, z.ZodType<Record<string, unknown>>>;

/** Componente React de cada tipo de bloco: exige um por schema e confere que as props servem a ele. */
export type BlockComponents<S extends BlockSchemas> = {
  [K in keyof S]: (props: z.output<S[K]>) => ReactNode;
};

export interface PageBlock {
  type: string;
  props: Record<string, unknown>;
}

export interface Page {
  blocks: PageBlock[];
}

/**
 * Schema de uma página para a coleção de conteúdo do site. Tipo desconhecido, prop inválida e chave
 * a mais param o build citando o campo, como blocks.3.props.title.
 */
export function pageSchema(schemas: BlockSchemas): z.ZodType<Page> {
  const [first, ...rest] = Object.entries(schemas).map(([type, props]) =>
    z.strictObject({ type: z.literal(type), props }),
  );
  if (!first) throw new Error('Blocos: nenhum schema de bloco registrado.');
  return z.strictObject({ blocks: z.array(z.discriminatedUnion('type', [first, ...rest])) });
}
