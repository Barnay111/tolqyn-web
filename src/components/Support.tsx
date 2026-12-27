import { legalHref, useLang } from '../i18n';
import { LINKS, PHONE, PHONE_HREF, SUPPORT_EMAIL, WHATSAPP_HREF } from '../site';
import { SITE_TEXTS } from '../siteTexts';
import { FaqList } from './Landing';
import { SitePage } from './SiteLayout';

export function Support() {
  const lang = useLang();
  const t = SITE_TEXTS[lang];
  const s = t.support;
  return (
    <SitePage>
      <section className="site-section first">
        <div className="site-wrap narrow">
          <div className="section-head left">
            <span className="eyebrow">{s.eyebrow}</span>
            <h1>{s.title}</h1>
            <p className="lead">{s.lead}</p>
          </div>

          <div className="contact-grid">
            <a className="contact-card" href={`mailto:${SUPPORT_EMAIL}`}>
              <span className="feature-icon">✉️</span>
              <div>
                <h3>{s.write}</h3>
                <p>{SUPPORT_EMAIL}</p>
                <p className="muted small">{s.writeNote}</p>
              </div>
            </a>
            <a className="contact-card" href={WHATSAPP_HREF} target="_blank" rel="noreferrer">
              <span className="feature-icon">💬</span>
              <div>
                <h3>WhatsApp</h3>
                <p>{PHONE}</p>
                <p className="muted small">{s.whatsappNote}</p>
              </div>
            </a>
            <a className="contact-card" href={PHONE_HREF}>
              <span className="feature-icon">📞</span>
              <div>
                <h3>{s.call}</h3>
                <p>{PHONE}</p>
                <p className="muted small">{s.callNote}</p>
              </div>
            </a>
            <a className="contact-card" href={LINKS.cabinet}>
              <span className="feature-icon">🗂️</span>
              <div>
                <h3>{s.cabinet}</h3>
                <p>{s.cabinetText}</p>
                <p className="muted small">{s.cabinetNote}</p>
              </div>
            </a>
          </div>

          <h2 className="sub">{s.faq}</h2>
          <FaqList />

          <h2 className="sub">{s.docs}</h2>
          <ul className="doc-links">
            <li><a href={legalHref(LINKS.privacy, lang)}>{t.footer.privacy}</a></li>
            <li><a href={legalHref(LINKS.terms, lang)}>{t.footer.terms}</a></li>
            <li><a href={legalHref(LINKS.deleteAccount, lang)}>{s.deleteAccount}</a></li>
          </ul>
          <p className="muted small">
            {s.operator}: {t.operatorName}, {s.country}.
          </p>
        </div>
      </section>
    </SitePage>
  );
}
