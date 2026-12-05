import type { BlockProps } from '../blocks/schemas';

export default function Process({ eyebrow, title, steps }: BlockProps<'process'>) {
  return (
    <section id="como" aria-labelledby="como-t" className="process__section">
      <div className="process__layout">
        <p className="process__copy">{eyebrow}</p>
        <h2 id="como-t" className="process__title">{title}</h2>
        <ol className="process__steps">
          {steps.map((step, index) => (
            <li key={index} className="process__item">
              <span className="process__mark">{index + 1}</span>
              <h3 className="process__subtitle">{step.title}</h3>
              <p className="process__copy-2">{step.copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
