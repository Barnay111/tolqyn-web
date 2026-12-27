import { useMemo, useState } from 'react';
import { formatLabel, formatPrice, formatRange, isEditable, publicationStatusLabel } from '../format';
import type { EventSummary, PublicationStatus } from '../types';
import { useCT } from '../cabinetTexts';
import { cityName, useLang } from '../i18n';

type Filter = 'ALL' | PublicationStatus;


interface Props {
  events: EventSummary[];
  busyId: string | null;
  onOpen: (event: EventSummary) => void;
  onSubmit: (event: EventSummary) => void;
}

export function EventList({ events, busyId, onOpen, onSubmit }: Props) {
  const T = useCT();
  const lang = useLang();
  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'ALL', label: T.list.all },
    { key: 'DRAFT', label: T.list.drafts },
    { key: 'PENDING_REVIEW', label: T.list.pending },
    { key: 'PUBLISHED', label: T.list.published },
    { key: 'REJECTED', label: T.list.rejected },
  ];
  const [filter, setFilter] = useState<Filter>('ALL');

  const counts = useMemo(() => {
    const c: Partial<Record<Filter, number>> = { ALL: events.length };
    for (const e of events) c[e.publicationStatus] = (c[e.publicationStatus] ?? 0) + 1;
    return c;
  }, [events]);

  const visible = filter === 'ALL' ? events : events.filter((e) => e.publicationStatus === filter);

  return (
    <div>
      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f.key} className={filter === f.key ? 'active' : ''} onClick={() => setFilter(f.key)}>
            {f.label}
            {counts[f.key] ? <span className="tab-count">{counts[f.key]}</span> : null}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card empty">
          {events.length === 0
            ? T.list.emptyOrg
            : T.list.emptySection}
        </div>
      ) : (
        <ul className="event-list">
          {visible.map((e) => (
            <li key={e.id} className="card event-row">
              {e.imageUrl ? (
                <img className="event-thumb" src={e.imageUrl} alt="" loading="lazy" />
              ) : (
                <div className="event-thumb event-thumb-empty" aria-hidden="true" />
              )}
              <button className="event-main" onClick={() => onOpen(e)}>
                <div className="event-title">{e.title}</div>
                <div className="muted small">
                  {formatRange(e.startAt, e.endAt)} · {formatLabel[e.format]}
                  {e.city ? ` · ${cityName(e.city, lang)}` : ''}
                  {' · '}
                  {formatPrice(e.isFree, e.price, e.currency)}
                </div>
              </button>
              <span className={`badge badge-${e.publicationStatus.toLowerCase()}`}>
                {publicationStatusLabel[e.publicationStatus]}
              </span>
              <div className="row-actions">
                <button className="btn btn-small" onClick={() => onOpen(e)}>
                  {isEditable(e.publicationStatus) ? T.list.edit : T.list.open}
                </button>
                {isEditable(e.publicationStatus) && (
                  <button
                    className="btn btn-small btn-primary"
                    disabled={busyId === e.id}
                    onClick={() => onSubmit(e)}
                  >
                    {busyId === e.id ? '…' : T.list.toModeration}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
