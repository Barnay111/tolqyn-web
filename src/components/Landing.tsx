import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../api';
import { formatPrice } from '../format';
import { LINKS, PHONE, STORE, SUPPORT_EMAIL, WHATSAPP_HREF } from '../site';
import type { EventSummary } from '../types';
import { SitePage } from './SiteLayout';

const FEATURES = [
  {
    icon: '📍',
    title: 'Всё по вашему городу',
    text: 'Хакатоны, конференции, гранты, стажировки, концерты и выставки — в одной ленте, без поиска по десяткам каналов.',
  },
  {
    icon: '🗓️',
    title: 'Календарь',
    text: 'Смотрите, что проходит сегодня, на выходных или в нужный день, и планируйте заранее.',
  },
  {
    icon: '⭐',
    title: 'Избранное без регистрации',
    text: 'Сохраняйте интересное одним касанием. Избранное хранится на телефоне — аккаунт не нужен.',
  },
  {
    icon: '🛡️',
    title: 'Только проверенное',
    text: 'Организации проходят проверку, а каждое мероприятие — модерацию перед публикацией.',
  },
];

const STEPS = [
  { title: 'Зарегистрируйтесь', text: 'Создайте аккаунт в кабинете — это бесплатно и занимает минуту.' },
  { title: 'Добавьте организацию', text: 'Расскажите, кто вы. Модератор проверит заявку и подтвердит организацию.' },
  { title: 'Публикуйте мероприятия', text: 'Заполните карточку события и отправьте на модерацию. После проверки его увидят все пользователи приложения.' },
];

export const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: 'Нужно ли регистрироваться в приложении?',
    a: 'Нет. Приложение открывается сразу: выберите город и смотрите афишу. Избранное сохраняется на телефоне.',
  },
  {
    q: 'Сколько это стоит?',
    a: 'Приложение и публикация мероприятий бесплатны. Мы не продаём билеты — условия участия и оплаты задаёт организатор.',
  },
  {
    q: 'Как добавить своё мероприятие?',
    a: (
      <>
        Зарегистрируйтесь в <a href={LINKS.cabinet}>кабинете организатора</a>, подайте заявку на организацию и после её
        проверки публикуйте события. Каждое мероприятие проходит модерацию.
      </>
    ),
  },
  {
    q: 'Я нашёл ошибку или недопустимый контент',
    a: (
      <>
        Нажмите «Пожаловаться» на карточке мероприятия в приложении или напишите на{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> или в{' '}
        <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">WhatsApp {PHONE}</a>. Жалобы рассматриваем в течение 24 часов.
      </>
    ),
  },
  {
    q: 'Какие данные вы собираете?',
    a: (
      <>
        Приложение не собирает персональные данные: в нём нет аккаунтов, рекламы и аналитики. Аккаунты есть только у
        организаторов. Подробно — в <a href={LINKS.privacy}>Политике конфиденциальности</a>.
      </>
    ),
  },
];

export function FaqList() {
  return (
    <div className="faq">
      {FAQ.map((item) => (
        <details key={item.q} className="faq-item">
          <summary>{item.q}</summary>
          <div className="faq-a">{item.a}</div>
        </details>
      ))}
    </div>
  );
}

const APPLE_ICON = (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
    <path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.3-.88-2.32-3.52zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.64-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.22z" />
  </svg>
);
const PLAY_ICON = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M4.5 2.8c-.3.3-.5.8-.5 1.4v15.6c0 .6.2 1.1.5 1.4l8.8-9.2-8.8-9.2zm9.9 10.3 2.6 2.7-10.9 6.3 8.3-9zm0-2.2-8.3-9 10.9 6.3-2.6 2.7zm3.9.9 2.9 1.7c.8.5.8 1.3 0 1.8l-2.9 1.6-2.8-2.6 2.8-2.5z" />
  </svg>
);

function StoreButtons() {
  const stores = [
    { name: 'App Store', caption: 'Загрузите в', href: STORE.appStore, icon: APPLE_ICON },
    { name: 'Google Play', caption: 'Доступно в', href: STORE.googlePlay, icon: PLAY_ICON },
  ];
  return (
    <div className="stores">
      {stores.map((s) =>
        s.href ? (
          <a key={s.name} className="store" href={s.href} target="_blank" rel="noreferrer">
            <span className="store-icon">{s.icon}</span>
            <span><small>{s.caption}</small>{s.name}</span>
          </a>
        ) : (
          <span key={s.name} className="store store-soon" aria-disabled="true">
            <span className="store-icon">{s.icon}</span>
            <span><small>Скоро в</small>{s.name}</span>
          </span>
        ),
      )}
    </div>
  );
}

const dayFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('ru-RU', { month: 'short' });
const timeFmt = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', hour: '2-digit', minute: '2-digit' });

function UpcomingEvents() {
  const [events, setEvents] = useState<EventSummary[] | null>(null);

  useEffect(() => {
    api.upcomingEvents(6).then(setEvents).catch(() => setEvents([]));
  }, []);

  if (!events || events.length === 0) return null; // nothing to show yet — skip the section entirely

  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="section-head">
          <span className="eyebrow">Афиша</span>
          <h2>Ближайшие мероприятия</h2>
        </div>
        <div className="upcoming">
          {events.map((e) => {
            const start = new Date(e.startAt);
            return (
              <article key={e.id} className="up-card">
                {e.imageUrl ? (
                  <img className="up-poster" src={e.imageUrl} alt="" loading="lazy" />
                ) : (
                  <div className="up-date">
                    <b>{dayFmt.format(start)}</b>
                    <span>{monthFmt.format(start).replace('.', '')}</span>
                  </div>
                )}
                <div className="up-body">
                  <div className="up-cat">{e.categories[0]?.name ?? 'Мероприятие'}</div>
                  <h3>{e.title}</h3>
                  <div className="muted small">
                    {e.imageUrl && `${dayFmt.format(start)} ${monthFmt.format(start).replace('.', '')}, `}
                    {timeFmt.format(start)}
                    {e.city ? ` · ${e.city.name}` : ''}
                    {e.organizationName ? ` · ${e.organizationName}` : ''}
                  </div>
                  <div className="up-price">{formatPrice(e.isFree, e.price, e.currency)}</div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="muted small center">Все мероприятия, календарь и избранное — в приложении Tolqyn.</p>
      </div>
    </section>
  );
}

function PhoneMock() {
  return (
    <div className="phone" aria-hidden="true">
      <div className="phone-screen">
        <div className="pm-top">
          <span className="pm-city">Кызылорда ▾</span>
          <span className="pm-dot" />
        </div>
        <div className="pm-chips">
          <span className="on">Все</span><span>IT</span><span>Культура</span><span>Гранты</span>
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className={`pm-card pm-card-${i}`}>
            <div className="pm-img" />
            <div className="pm-line w70" />
            <div className="pm-line w45" />
          </div>
        ))}
        <div className="pm-tabs"><i className="on" /><i /><i /><i /></div>
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <SitePage>
      <section className="hero">
        <div className="site-wrap hero-in">
          <div className="hero-text">
            <span className="eyebrow">Кызылорда · Казахстан</span>
            <h1>
              Все события города&nbsp;—<br />
              <span className="grad">в одном приложении</span>
            </h1>
            <p className="lead">
              Tolqyn собирает хакатоны, конференции, гранты, стажировки и культурные события в удобную ленту и
              календарь. Без регистрации и рекламы.
            </p>
            <StoreButtons />
            <p className="muted small">Вы организатор? <a href="#organizers">Публикуйте мероприятия бесплатно →</a></p>
          </div>
          <PhoneMock />
        </div>
      </section>

      <UpcomingEvents />

      <section className="site-section" id="features">
        <div className="site-wrap">
          <div className="section-head">
            <span className="eyebrow">Возможности</span>
            <h2>Ничего лишнего — только афиша</h2>
          </div>
          <div className="features">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="site-section" id="organizers">
        <div className="site-wrap">
          <div className="org-panel">
            <div className="section-head left">
              <span className="eyebrow">Организаторам</span>
              <h2>Расскажите о своём мероприятии всему городу</h2>
              <p className="muted">Университеты, IT-сообщества, фонды, культурные центры и бизнес — публикация бесплатна.</p>
            </div>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <span className="step-n">{i + 1}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <a className="btn btn-primary btn-lg" href={LINKS.cabinet}>
              Открыть кабинет организатора
            </a>
          </div>
        </div>
      </section>

      <section className="site-section" id="faq">
        <div className="site-wrap narrow">
          <div className="section-head">
            <span className="eyebrow">Вопросы</span>
            <h2>Частые вопросы</h2>
          </div>
          <FaqList />
          <p className="muted center">
            Не нашли ответ? <a href={LINKS.support}>Напишите в поддержку</a>
          </p>
        </div>
      </section>
    </SitePage>
  );
}
