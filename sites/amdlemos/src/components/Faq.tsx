import { useBlockEditing } from '@amdlemos/blocos/blocks/editing';
import type { BlockProps } from '../blocks/schemas';

export default function Faq({ title, description, questions }: BlockProps<'faq'>) {
  // No editor, as respostas ficam abertas, e clicar na pergunta não as fecha: o texto é editado ali.
  const editing = useBlockEditing() !== null;
  return (
    <section id="duvidas" aria-labelledby="duvidas-t" className="faq__section">
      <div className="faq__layout">
        <div className="faq__layout-2">
          <h2 id="duvidas-t" className="faq__title">{title}</h2>
          <p className="faq__copy">{description}</p>
        </div>
        <div className="faq__layout-3">
          {questions.map((item, index) => (
            <details key={index} className="faq__question" open={editing || undefined}><summary className="faq__summary" onClick={editing ? (event) => event.preventDefault() : undefined}>{item.question}</summary><p className="faq__copy-2">{item.answer}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}
