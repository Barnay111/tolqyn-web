import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api';
import { isEditable, verificationStatusLabel } from '../format';
import type { AuthResponse, EventDetails, EventSummary, Organization } from '../types';
import { EventForm, type ReferenceData } from './EventForm';
import { EventList } from './EventList';
import { EventView } from './EventView';
import { OrganizationForm } from './OrganizationForm';

const SELECTED_ORG_KEY = 'eventhub.selectedOrg';

type View =
  | { kind: 'list' }
  | { kind: 'new' }
  | { kind: 'edit'; event: EventDetails }
  | { kind: 'view'; event: EventDetails }
  | { kind: 'newOrg' };

function errorText(err: unknown) {
  return err instanceof ApiError ? err.message : 'Сервер недоступен. Проверьте интернет и попробуйте ещё раз.';
}

export function Cabinet({ user }: { user: AuthResponse }) {
  const [orgs, setOrgs] = useState<Organization[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(() => localStorage.getItem(SELECTED_ORG_KEY));
  const [view, setView] = useState<View>({ kind: 'list' });
  const [refs, setRefs] = useState<ReferenceData | null>(null);
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selected = orgs?.find((o) => o.id === selectedId) ?? null;

  // organizations of the current user
  useEffect(() => {
    api
      .myOrganizations()
      .then((list) => {
        setOrgs(list);
        setSelectedId((current) =>
          current && list.some((o) => o.id === current) ? current : (list[0]?.id ?? null),
        );
      })
      .catch((err) => setError(errorText(err)));
  }, []);

  useEffect(() => {
    if (selectedId) localStorage.setItem(SELECTED_ORG_KEY, selectedId);
  }, [selectedId]);

  // reference data for the event form, loaded once
  useEffect(() => {
    Promise.all([api.cities(), api.categories(), api.tags()])
      .then(([cities, categories, tags]) => setRefs({ cities, categories, tags }))
      .catch((err) => setError(errorText(err)));
  }, []);

  const loadEvents = useCallback(async (org: Organization) => {
    setEvents(null);
    try {
      setEvents(await api.organizationEvents(org.id));
    } catch (err) {
      setEvents([]);
      setError(errorText(err));
    }
  }, []);

  useEffect(() => {
    if (selected?.verificationStatus === 'VERIFIED') void loadEvents(selected);
    else setEvents(null);
    // reload only when the selected organization (or its status) changes
  }, [selected?.id, selected?.verificationStatus, loadEvents]);

  // a "saved / submitted" notice belongs to the list it was shown on — drop it when opening another screen
  useEffect(() => {
    if (view.kind !== 'list') setNotice(null);
  }, [view]);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice((n) => (n === message ? null : n)), 4000);
  }

  function selectOrg(id: string) {
    setSelectedId(id);
    setView({ kind: 'list' });
    setError(null);
  }

  async function openEvent(summary: EventSummary) {
    setError(null);
    try {
      const details = await api.eventDetails(summary.id);
      setView(isEditable(details.publicationStatus) ? { kind: 'edit', event: details } : { kind: 'view', event: details });
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function submitEvent(summary: EventSummary) {
    setBusyId(summary.id);
    setError(null);
    try {
      await api.submitEvent(summary.id);
      flash(`«${summary.title}» отправлено на модерацию`);
      if (selected) await loadEvents(selected);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  function onEventSaved(saved: EventDetails, submitted: boolean) {
    flash(submitted ? `«${saved.title}» отправлено на модерацию` : `Черновик «${saved.title}» сохранён`);
    setView({ kind: 'list' });
    if (selected) void loadEvents(selected);
  }

  function onOrgCreated(org: Organization) {
    setOrgs((list) => [...(list ?? []), org]);
    setSelectedId(org.id);
    setView({ kind: 'list' });
    flash('Заявка на организацию отправлена модератору');
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <a className="brand" href="/">
          <img className="brand-mark" src="/logo.png" alt="" />
          <div>
            <div className="brand-name">Tolqyn</div>
            <div className="muted small">Кабинет организатора</div>
          </div>
        </a>

        <div className="sidebar-section">Мои организации</div>
        {orgs === null && !error && <div className="muted small pad">Загрузка…</div>}
        <nav className="org-nav">
          {orgs?.map((o) => (
            <button
              key={o.id}
              className={`org-item ${o.id === selectedId && view.kind !== 'newOrg' ? 'active' : ''}`}
              onClick={() => selectOrg(o.id)}
            >
              <span className="org-name">{o.name}</span>
              <span className={`dot dot-${o.verificationStatus.toLowerCase()}`} title={verificationStatusLabel[o.verificationStatus]} />
            </button>
          ))}
        </nav>
        <button className="btn btn-ghost btn-block" onClick={() => setView({ kind: 'newOrg' })}>
          + Новая организация
        </button>

        <div className="sidebar-footer">
          <div className="small">{user.fullName}</div>
          <div className="muted small">{user.email}</div>
          <button className="btn btn-small" onClick={() => void api.logout()}>
            Выйти
          </button>
          <div className="sidebar-links small">
            <a href="/support">Поддержка</a>
            <a href="/legal/privacy.html">Конфиденциальность</a>
            <a href="/legal/delete-account.html">Удалить аккаунт</a>
          </div>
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

        {view.kind === 'newOrg' || (orgs !== null && orgs.length === 0) ? (
          <OrganizationForm
            onCreated={onOrgCreated}
            onCancel={orgs && orgs.length > 0 ? () => setView({ kind: 'list' }) : undefined}
          />
        ) : !selected ? null : selected.verificationStatus !== 'VERIFIED' ? (
          <div className="card form-card">
            <h2>{selected.name}</h2>
            {selected.verificationStatus === 'PENDING' ? (
              <div className="alert alert-info">
                Заявка на проверке у модератора. После подтверждения здесь появится управление мероприятиями —
                перезагрузите страницу, чтобы обновить статус.
              </div>
            ) : (
              <div className="alert alert-error">
                Модератор отклонил заявку. Публиковать мероприятия от имени этой организации нельзя. Вы можете подать
                новую заявку с уточнёнными данными.
              </div>
            )}
            <p className="description">{selected.description}</p>
            {selected.contacts && <p className="muted">Контакты: {selected.contacts}</p>}
          </div>
        ) : view.kind === 'new' || view.kind === 'edit' ? (
          refs ? (
            <EventForm
              key={view.kind === 'edit' ? view.event.id : 'new'}
              organization={selected}
              refs={refs}
              event={view.kind === 'edit' ? view.event : undefined}
              onSaved={onEventSaved}
              onCancel={() => setView({ kind: 'list' })}
            />
          ) : (
            <div className="muted">Загрузка справочников…</div>
          )
        ) : view.kind === 'view' ? (
          <EventView event={view.event} onBack={() => setView({ kind: 'list' })} />
        ) : (
          <>
            <header className="content-header">
              <div>
                <h1>{selected.name}</h1>
                <div className="muted small">Мероприятия организации</div>
              </div>
              <button className="btn btn-primary" onClick={() => setView({ kind: 'new' })}>
                + Новое мероприятие
              </button>
            </header>
            {events === null ? (
              <div className="muted">Загрузка мероприятий…</div>
            ) : (
              <EventList events={events} busyId={busyId} onOpen={openEvent} onSubmit={submitEvent} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
