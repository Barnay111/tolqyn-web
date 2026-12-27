import { useEffect, useState } from 'react';
import { api } from '../api';
import { categoryName, cityName, LOCALE, useLang, type Lang } from '../i18n';
import { LINKS, STORE } from '../site';
import { SITE_TEXTS } from '../siteTexts';
import type { EventSummary } from '../types';
import { SitePage } from './SiteLayout';

export function FaqList() {
  const t = SITE_TEXTS[useLang()];
  return (
    <div className="faq">
      {t.faq.items.map((item) => (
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
  const t = SITE_TEXTS[useLang()].stores;
  const stores = [
    { name: 'App Store', caption: t.download, href: STORE.appStore, icon: APPLE_ICON },
    { name: 'Google Play', caption: t.available, href: STORE.googlePlay, icon: PLAY_ICON },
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
            <span><small>{t.soon}</small>{s.name}</span>
          </span>
        ),
      )}
    </div>
  );
}

function formatters(lang: Lang) {
  const locale = LOCALE[lang];
  return {
    day: new Intl.DateTimeFormat(locale, { day: 'numeric' }),
    month: new Intl.DateTimeFormat(locale, { month: 'short' }),
    time: new Intl.DateTimeFormat(locale, { weekday: 'short', hour: '2-digit', minute: '2-digit' }),
    money: new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
  };
}

function UpcomingEvents() {
  const lang = useLang();
  const t = SITE_TEXTS[lang].upcoming;
  const f = formatters(lang);
  const dayFmt = f.day, monthFmt = f.month, timeFmt = f.time;
  const price = (e: EventSummary) =>
    e.isFree ? t.free : `${f.money.format(e.price)} ${e.currency === 'KZT' ? '₸' : e.currency}`;
  const [events, setEvents] = useState<EventSummary[] | null>(null);

  useEffect(() => {
    api.upcomingEvents(6).then(setEvents).catch(() => setEvents([]));
  }, []);

  if (!events || events.length === 0) return null; // nothing to show yet — skip the section entirely

  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="section-head">
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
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
                  <div className="up-cat">{e.categories[0] ? categoryName(e.categories[0], lang) : t.fallbackCategory}</div>
                  <h3>{e.title}</h3>
                  <div className="muted small">
                    {e.imageUrl && `${dayFmt.format(start)} ${monthFmt.format(start).replace('.', '')}, `}
                    {timeFmt.format(start)}
                    {e.city ? ` · ${cityName(e.city, lang)}` : ''}
                    {e.organizationName ? ` · ${e.organizationName}` : ''}
                  </div>
                  <div className="up-price">{price(e)}</div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="muted small center">{t.more}</p>
      </div>
    </section>
  );
}

function PhoneMock() {
  const t = SITE_TEXTS[useLang()].mock;
  return (
    <div className="phone" aria-hidden="true">
      <div className="phone-screen">
        <div className="pm-top">
          <span className="pm-city">{t.city} ▾</span>
          <span className="pm-dot" />
        </div>
        <div className="pm-chips">
          {t.chips.map((c, i) => (
            <span key={c} className={i === 0 ? 'on' : undefined}>{c}</span>
          ))}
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
  const t = SITE_TEXTS[useLang()];
  return (
    <SitePage>
      <section className="hero">
        <div className="site-wrap hero-in">
          <div className="hero-text">
            <span className="eyebrow">{t.hero.eyebrow}</span>
            <h1>
              {t.hero.title1}
              <br />
              <span className="grad">{t.hero.title2}</span>
            </h1>
            <p className="lead">{t.hero.lead}</p>
            <StoreButtons />
            <p className="muted small">
              {t.hero.organizerQ} <a href="#organizers">{t.hero.organizerLink}</a>
            </p>
          </div>
          <PhoneMock />
        </div>
      </section>

      <UpcomingEvents />

      <section className="site-section" id="features">
        <div className="site-wrap">
          <div className="section-head">
            <span className="eyebrow">{t.features.eyebrow}</span>
            <h2>{t.features.title}</h2>
          </div>
          <div className="features">
            {t.features.items.map((f) => (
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
              <span className="eyebrow">{t.organizers.eyebrow}</span>
              <h2>{t.organizers.title}</h2>
              <p className="muted">{t.organizers.lead}</p>
            </div>
            <ol className="steps">
              {t.organizers.steps.map((s, i) => (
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
              {t.organizers.cta}
            </a>
          </div>
        </div>
      </section>

      <section className="site-section" id="faq">
        <div className="site-wrap narrow">
          <div className="section-head">
            <span className="eyebrow">{t.faq.eyebrow}</span>
            <h2>{t.faq.title}</h2>
          </div>
          <FaqList />
          <p className="muted center">
            {t.faq.notFound} <a href={LINKS.support}>{t.faq.writeSupport}</a>
          </p>
        </div>
      </section>
    </SitePage>
  );
}
