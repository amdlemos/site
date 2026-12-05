import type { BlockProps } from '../blocks/schemas';

type Props = BlockProps<'services'>;
type Kind = Props['cards'][number]['kind'];

// Ícone de cada tipo de cartão; o tipo também escolhe a variante services__card--<tipo> do CSS.
const icons: Record<Kind, string> = {
  site: '<rect x="4" y="6" width="24" height="20" rx="2"></rect><path d="M4 12h24M9 9h1m3 0h1M9 17h9m-9 4h14"></path>',
  local: '<path d="M25 13c0 7-9 15-9 15S7 20 7 13a9 9 0 1 1 18 0Z"></path><circle cx="16" cy="13" r="3"></circle>',
  integrations: '<rect x="3" y="11" width="8" height="10" rx="2"></rect><rect x="21" y="3" width="8" height="8" rx="2"></rect><rect x="21" y="21" width="8" height="8" rx="2"></rect><path d="M11 16h5M16 7v18m0-18h5m-5 18h5"></path>',
  support: '<path d="m16 3 11 4v8c0 7-11 14-11 14S5 22 5 15V7l11-4Z"></path><path d="m11 15 4 4 7-8"></path>',
};

export default function Services({ title, description, cards, products }: Props) {
  return (
    <section id="servicos" aria-labelledby="servicos-t" className="services__section">
      <div className="services__layout">
        <div className="services__intro">
          <h2 id="servicos-t" className="services__title">{title}</h2>
          <p className="services__description">{description}</p>
        </div>
        <div className="services__grid">
          {cards.map((card, index) => (
            <article key={index} id={card.id} aria-labelledby={`${card.id}-t`} className={`services__card services__card--${card.kind}`}>
              <div className="services__card-top">
                <span className="services__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <svg className="services__icon" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: icons[card.kind] }} />
              </div>
              <h3 id={`${card.id}-t`} className="services__subtitle">{card.title}</h3>
              <p className="services__copy">{card.copy}</p>
              <ul className="services__deliverables" aria-label={card.deliverablesLabel}>
                {card.deliverables.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <div id="produtos" className="services__products">
          <p className="services__products-label">{products.label}</p>
          <p className="services__products-status">{products.status}</p>
        </div>
      </div>
    </section>
  );
}
