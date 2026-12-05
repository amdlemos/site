import { z } from 'astro/zod';
import type { AsciiArt } from './art';
import { catedral } from './arts/catedral';

/** Artes que o bloco do separador escolhe pelo nome: o JSON da página não guarda desenho. */
export const arts = { catedral } satisfies Record<string, AsciiArt>;

type ArtName = keyof typeof arts;
const pair = (title: string) =>
  z.tuple([z.string().meta({ title: 'Esquerda' }), z.string().meta({ title: 'Direita' })]).meta({ title });

/** Props do bloco AsciiDivider. A arte vem pelo nome, e o schema a troca pelo desenho. */
export const asciiDividerProps = z
  .strictObject({
    art: z
      .enum(Object.keys(arts) as [ArtName, ...ArtName[]])
      .meta({ title: 'Arte' })
      .transform((name): AsciiArt => arts[name]),
    size: z.number().positive().meta({ title: 'Tamanho da fonte (px)' }).optional(),
    labels: pair('Rótulos sobre a linha').optional(),
    captions: pair('Legendas abaixo da linha').optional(),
  })
  .meta({ title: 'Separador em caracteres' });
