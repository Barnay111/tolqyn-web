import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api';
import { formatLabel, formatPrice, formatRange, publicationStatusLabel } from '../format';
import type { AuthResponse, EventDetails, EventSummary, PublicationStatus } from '../types';
import { EventForm, type ReferenceData } from './EventForm';

type View = { kind: 'list' } | { kind: 'new' } | { kind: 'edit'; event: EventDetails };

const CITY_KEY = 'tolqyn.admin.city';

const FILTERS: { key: PublicationStatus | null; label: string }[] = [
  { key: null, label: 'Все статусы' },
  { key: 'PUBLISHED', label: 'Опубликованные' },
  { key: 'DRAFT', label: 'Черновики' },
  { key: 'PENDING_REVIEW', label: 'На модерации' },
  { key: 'ARCHIVED', label: 'Снятые' },
  { key: 'REJECTED', label: 'Отклонённые' },
];

function errorText(err: unknown) {
  return err instanceof ApiError ? err.message : 'Сервер недоступен. Проверьте интернет и попробуйте ещё раз.';
}

/** Admin cabinet: every event in one list; create, edit, publish at once, take down, delete. */
export function AdminCabinet({ user }: { user: AuthResponse }) {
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
    if (action === 'delete' && !window.confirm(`Удалить «${summary.title}» навсегда? Вернуть его будет нельзя.`)) return;
    setBusyId(summary.id);
    setError(null);
    try {
      if (action === 'publish') await api.publishEvent(summary.id);
      if (action === 'unpublish') await api.unpublishEvent(summary.id);
      if (action === 'delete') await api.deleteEvent(summary.id);
      flash(
        action === 'publish'
          ? `«${summary.title}» опубликовано`
          : action === 'unpublish'
            ? `«${summary.title}» снято с публикации`
            : `«${summary.title}» удалено`,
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
        ? `«${saved.title}» опубликовано`
        : `Черновик «${saved.title}» сохранён`,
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
            <div className="muted small">Админ-панель</div>
          </div>
        </a>

        <label className="field side-field">
          <span>Город</span>
          <select
            value={cityId ?? ''}
            onChange={(e) => {
              setCityId(e.target.value);
              setCategoryId(null);
              setView({ kind: 'list' });
            }}
          >
            {withEvents.length > 0 && (
              <optgroup label="Есть события">
                {withEvents.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {counts?.cities[c.id]}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={withEvents.length > 0 ? 'Остальные города' : 'Города'}>
              {withoutEvents.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="field side-field">
          <span>Категория</span>
          <select
            value={categoryId ?? ''}
            onChange={(e) => {
              setCategoryId(e.target.value || null);
              setView({ kind: 'list' });
            }}
          >
            <option value="">Все категории — {counts?.total ?? 0}</option>
            {refs?.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {counts?.categories[c.id] ?? 0}
              </option>
            ))}
          </select>
        </label>

        <button className="btn btn-primary btn-block" onClick={() => setView({ kind: 'new' })}>
          + Новое событие
        </button>

        <div className="sidebar-footer">
          <div className="small">{user.fullName}</div>
          <div className="muted small">{user.email}</div>
          <button className="btn btn-small" onClick={() => void api.logout()}>
            Выйти
          </button>
        </div>
      </aside>

      <main className="content">
        {notice && <div className="alert alert-success">{notice}</div>}
        {error && (
          <div className="alert alert-error">
            {error}
            <button className="link" onClick={() => setError(null)}>
              Скрыть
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
            <div className="muted">Загрузка справочников…</div>
          )
        ) : (
          <>
            <header className="content-header">
              <div>
                <h1>
                  {refs?.cities.find((c) => c.id === cityId)?.name ?? 'Город'}
                  {' · '}
                  {categoryId ? refs?.categories.find((c) => c.id === categoryId)?.name : 'все категории'}
                </h1>
                <div className="muted small">
                  {events === null ? 'Загрузка…' : `Событий: ${total} — сначала самые поздние по дате начала`}
                </div>
              </div>
              <input
                className="search-input"
                type="search"
                placeholder="Поиск по названию и описанию"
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
                  ? 'Ничего не найдено.'
                  : 'В этом городе и категории пока нет событий. Нажмите «+ Новое событие» — город и категория подставятся сами.'}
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
                          {e.city ? ` · ${e.city.name}` : ''}
                          {' · '}
                          {formatPrice(e.isFree, e.price, e.currency)}
                          {e.categories.length > 0 && ` · ${e.categories.map((c) => c.name).join(', ')}`}
                        </div>
                      </button>
                      {past && <span className="badge badge-archived">Прошло</span>}
                      <span className={`badge badge-${e.publicationStatus.toLowerCase()}`}>
                        {publicationStatusLabel[e.publicationStatus]}
                      </span>
                      <div className="row-actions">
                        <button className="btn btn-small" onClick={() => void open(e)}>
                          Изменить
                        </button>
                        {e.publicationStatus === 'PUBLISHED' ? (
                          <button className="btn btn-small" disabled={busyId === e.id} onClick={() => void act(e, 'unpublish')}>
                            Снять
                          </button>
                        ) : (
                          <button
                            className="btn btn-small btn-primary"
                            disabled={busyId === e.id}
                            onClick={() => void act(e, 'publish')}
                          >
                            Опубликовать
                          </button>
                        )}
                        <button
                          className="btn btn-small btn-danger"
                          disabled={busyId === e.id}
                          onClick={() => void act(e, 'delete')}
                        >
                          Удалить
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
