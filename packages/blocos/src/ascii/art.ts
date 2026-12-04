/**
 * Arte em caracteres para os componentes AsciiArt e AsciiDivider.
 *
 * `rows` é o desenho, uma linha por linha de texto; espaço é vazio. `tones` tem a mesma forma e dá o
 * tom de cada caractere: 1 claro, 2 médio, 3 escuro, a destaque; espaço ou ausência usa o tom 1.
 * As duas aceitam String.raw com quebra de linha logo depois da crase, para o desenho ficar legível
 * no código. Espaços no fim das linhas podem faltar: as linhas são completadas até a mais longa.
 * Cada célula mede 0,6 × 1,1 em (fonte monoespaçada com line-height 1,1); gere a arte nessa proporção.
 * Para criar uma arte a partir de uma foto, use o executável ascii-art deste pacote (npx ascii-art --help).
 */
export interface AsciiArt {
  rows: string;
  tones?: string;
}

export type AsciiTone = '1' | '2' | '3' | 'a';
export interface AsciiRun {
  tone: AsciiTone | null;
  text: string;
}

const TONES = new Set(['1', '2', '3', 'a']);

const toLines = (text: string) => {
  const lines = text.split('\n');
  if (lines[0] === '') lines.shift();
  if (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
  return lines.map((line) => Array.from(line.trimEnd()));
};

/** Valida a arte no build e agrupa os caracteres vizinhos de mesmo tom. */
export function toRuns(art: AsciiArt): AsciiRun[][] {
  const rows = toLines(art.rows);
  const tones = art.tones ? toLines(art.tones) : [];
  const width = Math.max(0, ...rows.map((row) => row.length));
  if (art.tones && tones.length !== rows.length) {
    throw new Error(`Arte ASCII: ${rows.length} linhas de desenho e ${tones.length} linhas de tons.`);
  }

  return rows.map((row, index) => {
    const toneRow = tones[index] ?? [];
    if (toneRow.length > row.length) {
      throw new Error(`Arte ASCII: a linha ${index + 1} dos tons é mais longa que a do desenho.`);
    }
    const runs: AsciiRun[] = [];
    for (let column = 0; column < width; column += 1) {
      const char = row[column] ?? ' ';
      const key = toneRow[column] ?? ' ';
      if (key !== ' ' && !TONES.has(key)) {
        throw new Error(`Arte ASCII: tom "${key}" desconhecido na linha ${index + 1}; use 1, 2, 3 ou a.`);
      }
      const tone = char === ' ' ? null : ((key === ' ' ? '1' : key) as AsciiTone);
      const last = runs.at(-1);
      if (last && last.tone === tone) last.text += char;
      else runs.push({ tone, text: char });
    }
    return runs;
  });
}
