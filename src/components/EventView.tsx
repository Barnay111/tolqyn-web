import { audienceLabel, formatDateTime, formatLabel, formatPrice, formatRange, publicationStatusLabel } from '../format';
import type { EventDetails } from '../types';

interface Props {
  event: EventDetails;
  onBack: () => void;
}

/** Read-only view for events that are under moderation, published or archived. */
export function EventView({ event, onBack }: Props) {
  const status = event.publicationStatus;
  return (
    <div className="card form-card">
      <div className="form-header">
        <div>
          <h2>{event.title}</h2>
          <span className={`badge badge-${status.toLowerCase()}`}>{publicationStatusLabel[status]}</span>
        </div>
        <button className="btn btn-ghost" onClick={onBack}>
          ← К списку
        </button>
      </div>

      {status === 'PENDING_REVIEW' && (
        <div className="alert alert-info">Мероприятие проверяет модератор. Пока проверка идёт, редактирование недоступно.</div>
      )}
      {status === 'PUBLISHED' && event.publishedAt && (
        <div className="alert alert-success">Опубликовано {formatDateTime(event.publishedAt)} и видно в приложении.</div>
      )}

      {event.imageUrl && <img className="poster-view" src={event.imageUrl} alt={`Постер: ${event.title}`} />}

      <dl className="details">
        <dt>Когда</dt>
        <dd>{formatRange(event.startAt, event.endAt)}</dd>
        {event.registrationDeadline && (
          <>
            <dt>Регистрация до</dt>
            <dd>{formatDateTime(event.registrationDeadline)}</dd>
          </>
        )}
        <dt>Формат</dt>
        <dd>{formatLabel[event.format]}</dd>
        <dt>Где</dt>
        <dd>{[event.city?.name, event.location].filter(Boolean).join(', ') || '—'}</dd>
        <dt>Стоимость</dt>
        <dd>{formatPrice(event.isFree, event.price, event.currency)}</dd>
        {event.targetAudiences.length > 0 && (
          <>
            <dt>Для кого</dt>
            <dd>{event.targetAudiences.map((a) => audienceLabel[a]).join(', ')}</dd>
          </>
        )}
        {event.categories.length > 0 && (
          <>
            <dt>Категории</dt>
            <dd>{event.categories.map((c) => c.name).join(', ')}</dd>
          </>
        )}
        {event.sourceUrl && (
          <>
            <dt>Ссылка</dt>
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
