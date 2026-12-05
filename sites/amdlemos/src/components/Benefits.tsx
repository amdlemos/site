import type { BlockProps } from '../blocks/schemas';

export default function Benefits({ eyebrow, title, items }: BlockProps<'benefits'>) {
  return (
    <section aria-labelledby="beneficios" className="benefits__section">
      <div className="benefits__layout">
        <div className="benefits__intro">
          <p className="benefits__eyebrow">{eyebrow}</p>
          <h2 id="beneficios" className="benefits__title">{title}</h2>
        </div>
        <ul className="benefits__grid">
          {items.map((item, index) => (
            <li key={index} className="benefits__item">
              <span className="benefits__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="benefits__subtitle">{item.title}</h3>
              <p className="benefits__copy">{item.copy}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
