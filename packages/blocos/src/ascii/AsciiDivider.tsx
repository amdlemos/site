import AsciiArt from './AsciiArt';
import type { AsciiArt as Art } from './art';
import './AsciiDivider.css';

interface Props {
  art: Art;
  /** Tamanho da fonte da arte em px; no celular ela fica 15% menor. */
  size?: number;
  /** Rótulos dos dois lados da base da arte, sobre a linha. */
  labels?: [string, string];
  /** Legendas abaixo da linha, uma em cada margem. */
  captions?: [string, string];
}

/** Faixa escura com uma arte em caracteres centrada sobre uma linha, com rótulos e legendas. */
export default function AsciiDivider({ art, size, labels = ['', ''], captions = ['', ''] }: Props) {
  return (
    <div className="ascii-divider" aria-hidden="true">
      <div className="ascii-divider__stage">
        {labels[0] && <span className="ascii-divider__label ascii-divider__label--start">{labels[0]}</span>}
        <div className="ascii-divider__art">
          <AsciiArt art={art} size={size} />
        </div>
        {labels[1] && <span className="ascii-divider__label ascii-divider__label--end">{labels[1]}</span>}
      </div>
      {(captions[0] || captions[1]) && (
        <div className="ascii-divider__captions">
          <span>{captions[0]}</span>
          <span>{captions[1]}</span>
        </div>
      )}
    </div>
  );
}
