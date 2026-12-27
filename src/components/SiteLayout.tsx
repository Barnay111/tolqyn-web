import type { ReactNode } from 'react';
import { getSession } from '../api';
import { legalHref, useLang } from '../i18n';
import { LINKS, PHONE, PHONE_HREF, SUPPORT_EMAIL, WHATSAPP_HREF } from '../site';
import { SITE_TEXTS } from '../siteTexts';
import { LanguageSelect } from './LanguageSelect';

export function SiteHeader() {
  const t = SITE_TEXTS[useLang()];
  const signedIn = getSession() !== null;
  return (
    <header className="site-top">
      <div className="site-wrap site-top-in">
        <a className="site-brand" href="/">
          <img src="/logo.png" alt="" width={34} height={34} />
          <span>Tolqyn</span>
        </a>
        <nav className="site-nav" aria-label={t.nav.sections}>
          <a href="/#features">{t.nav.features}</a>
          <a href="/#organizers">{t.nav.organizers}</a>
          <a href="/#faq">{t.nav.faq}</a>
        </nav>
        <div className="site-top-actions">
          <LanguageSelect />
          <a className="btn btn-primary btn-small" href={LINKS.cabinet}>
            {signedIn ? t.myCabinet : t.organizerLogin}
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const lang = useLang();
  const t = SITE_TEXTS[lang];
  return (
    <footer className="site-foot">
      <div className="site-wrap site-foot-in">
        <div className="site-foot-brand">
          <a className="site-brand" href="/">
            <img src="/logo.png" alt="" width={28} height={28} />
            <span>Tolqyn</span>
          </a>
          <p className="muted small">{t.footer.tagline}</p>
          <p className="muted small">© 2026 Tolqyn · {t.operatorName}</p>
        </div>
        <nav className="site-foot-links" aria-label={t.footer.docs}>
          <b>{t.footer.docs}</b>
          <a href={legalHref(LINKS.privacy, lang)}>{t.footer.privacy}</a>
          <a href={legalHref(LINKS.terms, lang)}>{t.footer.terms}</a>
          <a href={legalHref(LINKS.deleteAccount, lang)}>{t.footer.deleteAccount}</a>
        </nav>
        <nav className="site-foot-links" aria-label={t.footer.contact}>
          <b>{t.footer.contact}</b>
          <a href={LINKS.support}>{t.footer.support}</a>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          <a href={PHONE_HREF}>{PHONE}</a>
          <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={LINKS.cabinet}>{t.footer.cabinet}</a>
        </nav>
      </div>
    </footer>
  );
}

export function SitePage({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
