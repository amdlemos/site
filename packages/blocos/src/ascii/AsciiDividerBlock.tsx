import type { z } from 'astro/zod';
import AsciiDivider from './AsciiDivider';
import type { asciiDividerProps } from './block';
import { arts } from './catalog';

/** Separador como bloco de página: recebe a arte pelo nome, como no JSON, e desenha o AsciiDivider. */
export default function AsciiDividerBlock({ art, ...props }: z.output<typeof asciiDividerProps>) {
  return <AsciiDivider art={arts[art]} {...props} />;
}
