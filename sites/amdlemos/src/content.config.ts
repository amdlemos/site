import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { pageSchema } from '@amdlemos/blocos/blocks';
import { schemas } from './blocks/schemas';

/** Páginas montadas por blocos: cada arquivo JSON em src/content/pages é uma página. */
const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages' }),
  schema: pageSchema(schemas),
});

export const collections = { pages };
