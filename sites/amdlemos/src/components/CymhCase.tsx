import type { BlockProps } from '../blocks/schemas';
import { cymhUrl } from '../config/site';
import desktopHome from '../assets/cymh/home-desktop.webp';
import servicesPage from '../assets/cymh/servicos-desktop.webp';
import mobileHome from '../assets/cymh/home-mobile.webp';

export default function CymhCase({ eyebrow, title, meta, description, resultsTitle, results, disclaimer, linkLabel, shots }: BlockProps<'cymh-case'>) {
  return (
    <section id="caso" aria-labelledby="caso-t" className="case__section">
      <div className="case__layout">
        <p className="case__copy">{eyebrow}</p>
        <div className="case__layout-2">
          <div className="case__layout-3">
            <h2 id="caso-t" className="case__title">{title}</h2>
            <p className="case__copy-2">{meta}</p>
            <p className="case__copy-3">{description}</p>
            <h3 className="case__subtitle">{resultsTitle}</h3>
            <ul className="case__list">
              {results.map((result, index) => (
                <li key={index} className="case__item"><span className="case__mark"></span><span>{result}</span></li>
              ))}
            </ul>
            <p className="case__copy-4">{disclaimer}</p>
            {cymhUrl ? <a href={cymhUrl} className="case__link">{linkLabel}</a> : <span className="case__link">Site da CYMH · URL pendente</span>}
          </div>
          <div className="case__layout-3">
            <figure className="case__shot">
              <div className="case__shot-bar" aria-hidden="true"><span></span><span></span><span></span></div>
              <img src={desktopHome.src} width={desktopHome.width} height={desktopHome.height} alt={shots.desktopAlt} loading="lazy" decoding="async" />
            </figure>
            <div className="case__layout-5">
              <div className="case__layout-6 case__layout-6--shot"><img src={servicesPage.src} width={servicesPage.width} height={servicesPage.height} alt={shots.servicesAlt} loading="lazy" decoding="async" /></div>
              <div className="case__layout-6 case__layout-6--phone"><img src={mobileHome.src} width={mobileHome.width} height={mobileHome.height} alt={shots.mobileAlt} loading="lazy" decoding="async" /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
