import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api';
import { formatLabel, formatPrice, formatRange, publicationStatusLabel } from '../format';
import type { AuthResponse, EventDetails, EventSummary, PublicationStatus } from '../types';
import { EventForm, type ReferenceData } from './EventForm';
import { CABINET_TEXTS, useCT } from '../cabinetTexts';
import { categoryName, cityName, getLang, useLang } from '../i18n';
import { LanguageSelect } from './LanguageSelect';

type View = { kind: 'list' } | { kind: 'new' } | { kind: 'edit'; event: EventDetails };

const CITY_KEY = 'tolqyn.admin.city';


function errorText(err: unknown) {
  return err instanceof ApiError ? err.message : CABINET_TEXTS[getLang()].serverDown;
}

/** Admin cabinet: every event in one list; create, edit, publish at once, take down, delete. */
export function AdminCabinet({ user }: { user: AuthResponse }) {
  const T = useCT();
  const lang = useLang();
  const FILTERS: { key: PublicationStatus | null; label: string }[] = [
    { key: null, label: T.admin.allStatuses },
    { key: 'PUBLISHED', label: T.admin.published },
    { key: 'DRAFT', label: T.admin.drafts },
    { key: 'PENDING_REVIEW', label: T.admin.pending },
    { key: 'ARCHIVED', label: T.admin.archived },
    { key: 'REJECTED', label: T.admin.rejected },
  ];
  const [view, setView] = useState<View>({ kind: 'list' });
  const [refs, setRefs] = useState<ReferenceData | null>(null);
  const [filter, setFilter] = useState<PublicationStatus | null>(null);
  const [cityId, setCityId] = useState<string | null>(() => localStorage.getItem(CITY_KEY));
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [counts, setCounts] = useState<{ total: number; cities: Record<string, number>; categories: Record<string, number> } | null>(null);
  const [query, setQuery] = useState('');
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [total, setTotal] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.cities(), api.categories(), api.tags()])
      .then(([cities, categories, tags]) => {
        setRefs({ cities, categories, tags });
        // first visit, or the saved city is gone: start with the first city
        setCityId((cur) => (cur && cities.some((c) => c.id === cur) ? cur : (cities[0]?.id ?? null)));
      })
      .catch((err) => setError(errorText(err)));
  }, []);

  useEffect(() => {
    if (cityId) localStorage.setItem(CITY_KEY, cityId);
  }, [cityId]);

  const load = useCallback(async () => {
    if (!cityId) return;
    try {
      const [page, c] = await Promise.all([
        api.adminEvents({ status: filter, cityId, categoryId }, query),
        api.adminEventCounts(cityId),
      ]);
      setEvents(page.content);
      setTotal(page.totalElements);
      setCounts(c);
    } catch (err) {
      setEvents([]);
      setError(errorText(err));
    }
  }, [filter, cityId, categoryId, query]);

  // reload on filter change at once, on typing after a short pause
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), query ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [load, query]);

  useEffect(() => {
    if (view.kind !== 'list') setNotice(null);
  }, [view]);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice((n) => (n === message ? null : n)), 4000);
  }

  async function open(summary: EventSummary) {
    setError(null);
    try {
      setView({ kind: 'edit', event: await api.eventDetails(summary.id) });
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function act(summary: EventSummary, action: 'publish' | 'unpublish' | 'delete') {
    if (action === 'delete' && !window.confirm(T.admin.confirmDelete(summary.title))) return;
    setBusyId(summary.id);
    setError(null);
    try {
      if (action === 'publish') await api.publishEvent(summary.id);
      if (action === 'unpublish') await api.unpublishEvent(summary.id);
      if (action === 'delete') await api.deleteEvent(summary.id);
      flash(
        action === 'publish'
          ? T.admin.publishedMsg(summary.title)
          : action === 'unpublish'
            ? T.admin.unpublishedMsg(summary.title)
            : T.admin.deletedMsg(summary.title),
      );
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  function onSaved(saved: EventDetails, published: boolean) {
    flash(
      published || saved.publicationStatus === 'PUBLISHED'
        ? T.admin.publishedMsg(saved.title)
        : T.admin.draftSaved(saved.title),
    );
    setView({ kind: 'list' });
    void load();
  }

  const now = Date.now();
  // cities that already have events go first in the dropdown
  const cities = refs?.cities ?? [];
  const withEvents = cities.filter((c) => (counts?.cities[c.id] ?? 0) > 0);
  const withoutEvents = cities.filter((c) => !((counts?.cities[c.id] ?? 0) > 0));

  return (
    <div className="layout">
      <aside className="sidebar">
        <a className="brand" href="/">
          <img className="brand-mark" src="/logo.png" alt="" />
          <div>
            <div className="brand-name">Tolqyn</div>
            <div className="muted small">{T.adminPanel}</div>
          </div>
        </a>

        <label className="field side-field">
          <span>{T.admin.city}</span>
          <select
            value={cityId ?? ''}
            onChange={(e) => {
              setCityId(e.target.value);
              setCategoryId(null);
              setView({ kind: 'list' });
            }}
          >
            {withEvents.length > 0 && (
              <optgroup label={T.admin.withEvents}>
                {withEvents.map((c) => (
                  <option key={c.id} value={c.id}>
                    {cityName(c, lang)} — {counts?.cities[c.id]}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={withEvents.length > 0 ? T.admin.otherCities : T.admin.cities}>
              {withoutEvents.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="field side-field">
          <span>{T.admin.category}</span>
          <select
            value={categoryId ?? ''}
            onChange={(e) => {
              setCategoryId(e.target.value || null);
              setView({ kind: 'list' });
            }}
          >
            <option value="">{T.admin.allCategories} — {counts?.total ?? 0}</option>
            {refs?.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryName(c, lang)} — {counts?.categories[c.id] ?? 0}
              </option>
            ))}
          </select>
        </label>

        <button className="btn btn-primary btn-block" onClick={() => setView({ kind: 'new' })}>
          {T.admin.newEvent}
        </button>

        <div className="sidebar-footer">
          <div className="small">{user.fullName}</div>
          <div className="muted small">{user.email}</div>
          <button className="btn btn-small" onClick={() => void api.logout()}>
            {T.logout}
          </button>
          <LanguageSelect />
        </div>
      </aside>

      <main className="content">
        {notice && <div className="alert alert-success">{notice}</div>}
        {error && (
          <div className="alert alert-error">
            {error}
            <button className="link" onClick={() => setError(null)}>
              {T.hide}
            </button>
          </div>
        )}

        {view.kind !== 'list' ? (
          refs ? (
            <EventForm
              key={view.kind === 'edit' ? view.event.id : 'new'}
              admin
              organization={view.kind === 'edit' ? view.event.organization : null}
              refs={refs}
              defaults={{ cityId: cityId ?? undefined, categoryIds: categoryId ? [categoryId] : [] }}
              event={view.kind === 'edit' ? view.event : undefined}
              onSaved={onSaved}
              onCancel={() => setView({ kind: 'list' })}
            />
          ) : (
            <div className="muted">{T.loadingRefs}</div>
          )
        ) : (
          <>
            <header className="content-header">
              <div>
                <h1>
                  {(() => { const c = refs?.cities.find((x) => x.id === cityId); return c ? cityName(c, lang) : T.admin.city; })()}
                  {' · '}
                  {(() => { const c = categoryId ? refs?.categories.find((x) => x.id === categoryId) : undefined; return c ? categoryName(c, lang) : T.admin.allCategoriesLower; })()}
                </h1>
                <div className="muted small">
                  {events === null ? T.loading : T.admin.eventsCount(total)}
                </div>
              </div>
              <input
                className="search-input"
                type="search"
                placeholder={T.admin.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </header>

            <div className="tabs">
              {FILTERS.map((f) => (
                <button key={f.label} className={filter === f.key ? 'active' : ''} onClick={() => setFilter(f.key)}>
                  {f.label}
                </button>
              ))}
            </div>

            {events !== null && events.length === 0 ? (
              <div className="card empty">
                {query
                  ? T.admin.notFound
                  : T.admin.empty}
              </div>
            ) : (
              <ul className="event-list">
                {events?.map((e) => {
                  const past = new Date(e.endAt).getTime() < now;
                  return (
                    <li key={e.id} className="card event-row">
                      {e.imageUrl ? (
                        <img className="event-thumb" src={e.imageUrl} alt="" loading="lazy" />
                      ) : (
                        <div className="event-thumb event-thumb-empty" aria-hidden="true" />
                      )}
                      <button className="event-main" onClick={() => void open(e)}>
                        <div className="event-title">{e.title}</div>
                        <div className="muted small">
                          {formatRange(e.startAt, e.endAt)} · {formatLabel[e.format]}
                          {e.city ? ` · ${cityName(e.city, lang)}` : ''}
                          {' · '}
                          {formatPrice(e.isFree, e.price, e.currency)}
                          {e.categories.length > 0 && ` · ${e.categories.map((c) => categoryName(c, lang)).join(', ')}`}
                        </div>
                      </button>
                      {past && <span className="badge badge-archived">{T.admin.past}</span>}
                      <span className={`badge badge-${e.publicationStatus.toLowerCase()}`}>
                        {publicationStatusLabel[e.publicationStatus]}
                      </span>
                      <div className="row-actions">
                        <button className="btn btn-small" onClick={() => void open(e)}>
                          {T.admin.edit}
                        </button>
                        {e.publicationStatus === 'PUBLISHED' ? (
                          <button className="btn btn-small" disabled={busyId === e.id} onClick={() => void act(e, 'unpublish')}>
                            {T.admin.unpublish}
                          </button>
                        ) : (
                          <button
                            className="btn btn-small btn-primary"
                            disabled={busyId === e.id}
                            onClick={() => void act(e, 'publish')}
                          >
                            {T.admin.publish}
                          </button>
                        )}
                        <button
                          className="btn btn-small btn-danger"
                          disabled={busyId === e.id}
                          onClick={() => void act(e, 'delete')}
                        >
                          {T.admin.delete}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}
