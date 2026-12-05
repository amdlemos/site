import { z } from 'astro/zod';
import { arts } from './catalog';

type ArtName = keyof typeof arts;
const pair = (title: string) =>
  z.tuple([z.string().meta({ title: 'Esquerda', inline: true }), z.string().meta({ title: 'Direita', inline: true })]).meta({ title });

/** Props do bloco do separador, desenhado por AsciiDividerBlock. A arte vem pelo nome, como no JSON. */
export const asciiDividerProps = z
  .strictObject({
    art: z.enum(Object.keys(arts) as [ArtName, ...ArtName[]]).meta({ title: 'Arte' }),
    size: z.number().positive().meta({ title: 'Tamanho da fonte (px)' }).optional(),
    labels: pair('Rótulos sobre a linha').optional(),
    captions: pair('Legendas abaixo da linha').optional(),
  })
  .meta({ title: 'Separador em caracteres' });
