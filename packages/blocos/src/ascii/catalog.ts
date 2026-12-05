import type { AsciiArt } from './art';
import { catedral } from './arts/catedral';

/** Artes que o bloco do separador escolhe pelo nome: o JSON da página não guarda desenho. */
export const arts = { catedral } satisfies Record<string, AsciiArt>;
