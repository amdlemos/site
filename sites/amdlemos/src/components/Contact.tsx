import type { BlockProps } from '../blocks/schemas';
import { site, whatsappUrl } from '../config/site';

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M13 6l6 6-6 6"></path></svg>
  );
}

export default function Contact({ title, whatsappLabel, emailLabel }: BlockProps<'contact'>) {
  return (
    <section id="contato" aria-labelledby="contato-t" className="contact__section">
      <div className="contact__layout">
        <h2 id="contato-t" className="contact__title">{title}</h2>
        <div className="contact__layout-2">
          {whatsappUrl ? (
            <a href={whatsappUrl} className="contact__link">{whatsappLabel}<Arrow /></a>
          ) : (
            <button type="button" disabled aria-describedby="whatsapp-pending" className="contact__link">{whatsappLabel}<Arrow /></button>
          )}
          {site.email && <p className="contact__copy">{emailLabel}{' '}<a href={`mailto:${site.email}`} className="contact__email">{site.email}</a></p>}
          {site.phone && <p className="contact__copy">{site.phone}</p>}
          {!whatsappUrl && <p id="whatsapp-pending" className="pending-note pending-note--contact">WhatsApp pendente de configuração.</p>}
        </div>
      </div>
    </section>
  );
}
