import { z } from 'astro/zod';
import type { AsciiArt } from './art';
import { catedral } from './arts/catedral';

/** Artes que o bloco do separador escolhe pelo nome: o JSON da página não guarda desenho. */
export const arts = { catedral } satisfies Record<string, AsciiArt>;

type ArtName = keyof typeof arts;
const pair = z.tuple([z.string(), z.string()]);

/** Props do bloco AsciiDivider. A arte vem pelo nome, e o schema a troca pelo desenho. */
export const asciiDividerProps = z.strictObject({
  art: z.enum(Object.keys(arts) as [ArtName, ...ArtName[]]).transform((name): AsciiArt => arts[name]),
  size: z.number().positive().optional(),
  labels: pair.optional(),
  captions: pair.optional(),
});
