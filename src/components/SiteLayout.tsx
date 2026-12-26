import type { ReactNode } from 'react';
import { getSession } from '../api';
import { LINKS, OPERATOR, PHONE, PHONE_HREF, SUPPORT_EMAIL, WHATSAPP_HREF } from '../site';

export function SiteHeader() {
  const signedIn = getSession() !== null;
  return (
    <header className="site-top">
      <div className="site-wrap site-top-in">
        <a className="site-brand" href="/">
          <img src="/logo.png" alt="" width={34} height={34} />
          <span>Tolqyn</span>
        </a>
        <nav className="site-nav" aria-label="Разделы">
          <a href="/#features">Возможности</a>
          <a href="/#organizers">Организаторам</a>
          <a href="/#faq">Вопросы</a>
        </nav>
        <a className="btn btn-primary btn-small" href={LINKS.cabinet}>
          {signedIn ? 'Мой кабинет' : 'Вход для организаторов'}
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="site-wrap site-foot-in">
        <div className="site-foot-brand">
          <a className="site-brand" href="/">
            <img src="/logo.png" alt="" width={28} height={28} />
            <span>Tolqyn</span>
          </a>
          <p className="muted small">Афиша мероприятий Кызылорды и Казахстана.</p>
          <p className="muted small">© 2026 Tolqyn · {OPERATOR}</p>
        </div>
        <nav className="site-foot-links" aria-label="Документы">
          <b>Документы</b>
          <a href={LINKS.privacy}>Политика конфиденциальности</a>
          <a href={LINKS.terms}>Пользовательское соглашение</a>
          <a href={LINKS.deleteAccount}>Удаление аккаунта</a>
        </nav>
        <nav className="site-foot-links" aria-label="Связь">
          <b>Связь</b>
          <a href={LINKS.support}>Поддержка</a>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          <a href={PHONE_HREF}>{PHONE}</a>
          <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={LINKS.cabinet}>Кабинет организатора</a>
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
