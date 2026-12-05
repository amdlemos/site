import type { BlockProps } from '../blocks/schemas';
import { site } from '../config/site';
import praca from '../assets/maringa/praca.webp';

export default function About({ eyebrow, title, description, note, facts, photoAlt }: BlockProps<'about'>) {
  return (
    <section id="sobre" aria-labelledby="sobre-t">
      <div className="about__layout">
        <div className="about__layout-2">
          <img className="about__photo" src={praca.src} width={praca.width} height={praca.height} alt={photoAlt} loading="lazy" decoding="async" />
        </div>
        <div className="about__layout-4">
          <p className="about__copy">{eyebrow}</p>
          <h2 id="sobre-t" className="about__title">{title}</h2>
          <p className="about__copy-2">{description}</p>
          <p className="about__copy-3">{note}</p>
          <dl className="about__facts">
            {facts.map((fact, index) => (
              <div key={index}><dt className="about__term">{fact.term}</dt><dd className="about__value">{fact.value}</dd></div>
            ))}
            {site.cnpj && <div><dt className="about__term">CNPJ</dt><dd className="about__value">{site.cnpj}</dd></div>}
          </dl>
        </div>
      </div>
    </section>
  );
}
