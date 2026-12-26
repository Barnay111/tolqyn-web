import { LINKS, OPERATOR, PHONE, PHONE_HREF, SUPPORT_EMAIL, WHATSAPP_HREF } from '../site';
import { FaqList } from './Landing';
import { SitePage } from './SiteLayout';

export function Support() {
  return (
    <SitePage>
      <section className="site-section first">
        <div className="site-wrap narrow">
          <div className="section-head left">
            <span className="eyebrow">Поддержка</span>
            <h1>Чем мы можем помочь?</h1>
            <p className="lead">Вопросы по приложению, публикации мероприятий, жалобы на контент и запросы о данных.</p>
          </div>

          <div className="contact-grid">
            <a className="contact-card" href={`mailto:${SUPPORT_EMAIL}`}>
              <span className="feature-icon">✉️</span>
              <div>
                <h3>Написать нам</h3>
                <p>{SUPPORT_EMAIL}</p>
                <p className="muted small">Отвечаем в течение 1–3 рабочих дней, жалобы на контент — в течение 24 часов.</p>
              </div>
            </a>
            <a className="contact-card" href={WHATSAPP_HREF} target="_blank" rel="noreferrer">
              <span className="feature-icon">💬</span>
              <div>
                <h3>WhatsApp</h3>
                <p>{PHONE}</p>
                <p className="muted small">Быстрее всего — написать сюда. Можно и позвонить.</p>
              </div>
            </a>
            <a className="contact-card" href={PHONE_HREF}>
              <span className="feature-icon">📞</span>
              <div>
                <h3>Позвонить</h3>
                <p>{PHONE}</p>
                <p className="muted small">Вопросы по приложению и публикации мероприятий.</p>
              </div>
            </a>
            <a className="contact-card" href={LINKS.cabinet}>
              <span className="feature-icon">🗂️</span>
              <div>
                <h3>Кабинет организатора</h3>
                <p>Регистрация, организации и мероприятия</p>
                <p className="muted small">Публикация бесплатна, каждое событие проходит модерацию.</p>
              </div>
            </a>
          </div>

          <h2 className="sub">Частые вопросы</h2>
          <FaqList />

          <h2 className="sub">Документы</h2>
          <ul className="doc-links">
            <li><a href={LINKS.privacy}>Политика конфиденциальности</a></li>
            <li><a href={LINKS.terms}>Пользовательское соглашение</a></li>
            <li><a href={LINKS.deleteAccount}>Удаление аккаунта организатора</a></li>
          </ul>
          <p className="muted small">Оператор сервиса: {OPERATOR}, Республика Казахстан.</p>
        </div>
      </section>
    </SitePage>
  );
}
