import { audienceLabel, formatDateTime, formatLabel, formatPrice, formatRange, publicationStatusLabel } from '../format';
import type { EventDetails } from '../types';
import { useCT } from '../cabinetTexts';
import { categoryName, cityName, useLang } from '../i18n';

interface Props {
  event: EventDetails;
  onBack: () => void;
}

/** Read-only view for events that are under moderation, published or archived. */
export function EventView({ event, onBack }: Props) {
  const T = useCT();
  const V = T.view;
  const lang = useLang();
  const status = event.publicationStatus;
  return (
    <div className="card form-card">
      <div className="form-header">
        <div>
          <h2>{event.title}</h2>
          <span className={`badge badge-${status.toLowerCase()}`}>{publicationStatusLabel[status]}</span>
        </div>
        <button className="btn btn-ghost" onClick={onBack}>
          {T.backToList}
        </button>
      </div>

      {status === 'PENDING_REVIEW' && (
        <div className="alert alert-info">{V.pendingNote}</div>
      )}
      {status === 'PUBLISHED' && event.publishedAt && (
        <div className="alert alert-success">{V.publishedNote(formatDateTime(event.publishedAt))}</div>
      )}

      {event.imageUrl && <img className="poster-view" src={event.imageUrl} alt={V.posterAlt(event.title)} />}

      <dl className="details">
        <dt>{V.when}</dt>
        <dd>{formatRange(event.startAt, event.endAt)}</dd>
        {event.registrationDeadline && (
          <>
            <dt>{V.regUntil}</dt>
            <dd>{formatDateTime(event.registrationDeadline)}</dd>
          </>
        )}
        <dt>{V.format}</dt>
        <dd>{formatLabel[event.format]}</dd>
        <dt>{V.where}</dt>
        <dd>{[event.city ? cityName(event.city, lang) : null, event.location].filter(Boolean).join(', ') || '—'}</dd>
        <dt>{V.price}</dt>
        <dd>{formatPrice(event.isFree, event.price, event.currency)}</dd>
        {event.targetAudiences.length > 0 && (
          <>
            <dt>{V.forWhom}</dt>
            <dd>{event.targetAudiences.map((a) => audienceLabel[a]).join(', ')}</dd>
          </>
        )}
        {event.categories.length > 0 && (
          <>
            <dt>{V.categories}</dt>
            <dd>{event.categories.map((c) => categoryName(c, lang)).join(', ')}</dd>
          </>
        )}
        {event.sourceUrl && (
          <>
            <dt>{V.link}</dt>
            <dd>
              <a href={event.sourceUrl} target="_blank" rel="noreferrer">
                {event.sourceUrl}
              </a>
            </dd>
          </>
        )}
      </dl>
      <p className="description">{event.description}</p>
    </div>
  );
}
