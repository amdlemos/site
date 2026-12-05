import type { CSSProperties } from 'react';
import { toRuns, type AsciiArt as Art } from './art';
import './AsciiArt.css';

interface Props {
  art: Art;
  /** Tamanho da fonte em px; a altura da arte é linhas × size × 1,1. */
  size?: number;
  /** Descrição para leitores de tela. Sem ela, a arte é decorativa. */
  label?: string;
}

/** Arte em caracteres: uma linha de texto por linha do desenho, com cada tom num span. */
export default function AsciiArt({ art, size = 6, label }: Props) {
  return (
    <div
      className="ascii-art"
      style={{ '--ascii-size': `${size}px` } as CSSProperties}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    >
      {toRuns(art).map((runs, row) => (
        <span key={row} className="ascii-art__row">
          {runs.map((run, index) =>
            run.tone ? (
              <span key={index} className={`ascii-art__t${run.tone}`}>
                {run.text}
              </span>
            ) : (
              run.text
            ),
          )}
        </span>
      ))}
    </div>
  );
}
