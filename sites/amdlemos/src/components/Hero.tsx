import { useBlockEditing } from '@amdlemos/blocos/blocks/editing';
import type { BlockProps } from '../blocks/schemas';
import heroSource from './Hero.tsx?raw';
import cymhDesktop from '../assets/cymh/home-desktop.webp';
import cymhMobile from '../assets/cymh/home-mobile.webp';

type Props = BlockProps<'hero'>;

// A janela de código mostra o trecho real deste arquivo, da introdução até as ações, com os números
// de linha do arquivo, className escrito como class e cada expressão {caminho} trocada pelo valor da
// prop: a marcação que a página recebe. O trecho é lido no build e acompanha qualquer edição.
const sourceLines = heroSource.split('\n');
const introIndex = sourceLines.findIndex((line) => line.trim().startsWith('<div className="hero__intro">'));
const lastLinkIndex = sourceLines.findIndex((line, index) => index > introIndex && line.includes('hero__link-2'));
const excerpt = sourceLines.slice(introIndex, lastLinkIndex + 3);
const indent = excerpt[0].length - excerpt[0].trimStart().length;

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const highlightTag = (tag: string) => {
  const match = tag.match(/^(<\/?[\w-]+)([^>]*?)(\/?>)$/);
  if (!match) return escapeHtml(tag);
  const [, open, attributes, close] = match;
  const values = escapeHtml(attributes).replace(/"[^"]*"/g, (value) => `<span class="hero__code-string">${value}</span>`);
  return `<span class="hero__code-tag">${escapeHtml(open)}</span>${values}<span class="hero__code-tag">${escapeHtml(close)}</span>`;
};
const highlight = (line: string) =>
  line
    .split(/(<[^>]+>)/g)
    .map((part) => {
      if (part.startsWith('<')) return highlightTag(part);
      return part.trim() ? `<span class="hero__code-text">${escapeHtml(part)}</span>` : part;
    })
    .join('');

/** Linhas da janela de código, com o texto das props no lugar das expressões. */
function codeLines(props: Props) {
  const propText = (path: string) => {
    const value = path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], props);
    if (typeof value !== 'string') throw new Error(`Hero: a janela de código não acha o texto da prop ${path}.`);
    return value;
  };
  const fillProps = (line: string) =>
    line.replace(/=\{([\w.]+)\}/g, (_, path: string) => `="${propText(path)}"`).replace(/\{([\w.]+)\}/g, (_, path: string) => propText(path));
  return excerpt.map((line, index) => ({
    number: introIndex + index + 1,
    html: highlight(fillProps(line.slice(indent).replaceAll('className=', 'class='))),
    current: line.trimStart().startsWith('<h1'),
  }));
}

export default function Hero(props: Props) {
  const { eyebrow, title, description, primary, secondary, showcase } = props;
  // No editor, o texto dos campos editáveis na própria prévia vem do contexto, para a janela de código.
  const source = (useBlockEditing()?.props as Props | undefined) ?? props;
  return (
    <section aria-labelledby="hero-title" className="hero__section">
      <div className="hero__layout">
        <div className="hero__intro">
          <p className="hero__eyebrow"><span className="hero__mark" aria-hidden="true"></span>{eyebrow}</p>
          <h1 id="hero-title" className="hero__title">{title}</h1>
          <p className="hero__description">{description}</p>
          <div className="hero__actions">
            <a href={primary.href} className="hero__link">{primary.label}</a>
            <a href={secondary.href} className="hero__link-2">{secondary.label}</a>
          </div>
        </div>
        <div className="hero__art">
          <div className="hero__code" aria-hidden="true">
            <p className="hero__code-file">src/components/Hero.tsx</p>
            <ol className="hero__code-lines">
              {codeLines(source).map((line) => (
                <li key={line.number} className={line.current ? 'hero__code-line hero__code-line--current' : 'hero__code-line'}>
                  <span className="hero__code-number">{line.number}</span>
                  <code dangerouslySetInnerHTML={{ __html: line.html }} />
                </li>
              ))}
            </ol>
          </div>
          <figure className="hero__shot">
            <div className="hero__shot-bar" aria-hidden="true"><span className="hero__shot-dot"></span><span className="hero__shot-dot"></span><span className="hero__shot-dot"></span><span className="hero__shot-name">{showcase.name}</span></div>
            <img src={cymhDesktop.src} width={cymhDesktop.width} height={cymhDesktop.height} alt={showcase.desktopAlt} decoding="async" />
          </figure>
          <div className="hero__phone">
            <img src={cymhMobile.src} width={cymhMobile.width} height={cymhMobile.height} alt={showcase.mobileAlt} decoding="async" />
          </div>
        </div>
      </div>
    </section>
  );
}
