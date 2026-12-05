import type { BlockProps } from '../blocks/schemas';
import './ServiceOverview.css';

export default function ServiceOverview({ label, site, local, contact }: BlockProps<'service-overview'>) {
  return (
    <div className="overview__section">
      <figure className="overview__figure" aria-label={label}>
        <div className="overview__showcase">
          <div className="overview__panel overview__site">
            <div>
              <p className="overview__panel-label"><span className="overview__mark" aria-hidden="true"></span>{site.label}</p>
              <p className="overview__site-title">{site.title}</p>
              <p className="overview__site-copy">{site.copy}</p>
            </div>
            <dl className="overview__site-pages">
              {site.pages.map((page, index) => (
                <div key={index} className="overview__site-page">
                  <dt><span className="overview__page-mark" aria-hidden="true"></span>{page.name}</dt>
                  <dd>{page.caption}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="overview__panel overview__local">
            <p className="overview__panel-label"><span>{local.label}</span><span aria-hidden="true">02</span></p>
            <div className="overview__town">
              <p className="overview__town-name">{local.town}</p>
              <div className="overview__town-rule" aria-hidden="true"><span></span></div>
              <p className="overview__town-region">{local.region}</p>
              <p className="overview__town-meta" aria-hidden="true">{local.meta}</p>
            </div>
          </div>

          <div className="overview__panel overview__contact">
            <p className="overview__panel-label">{contact.label}</p>
            <p className="overview__panel-title">{contact.title}</p>
            <div className="overview__contact-path">
              <span>{contact.path[0]}</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"></path></svg>
              <span>{contact.path[1]}</span>
            </div>
          </div>
        </div>
      </figure>
    </div>
  );
}
