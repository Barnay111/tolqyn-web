import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../api';
import { audienceLabel, formatLabel, isoToLocalInput, localInputToIso } from '../format';
import type {
  Category,
  City,
  EventDetails,
  EventFormat,
  EventPayload,
  Organization,
  Tag,
  TargetAudience,
} from '../types';

export interface ReferenceData {
  cities: City[];
  categories: Category[];
  tags: Tag[];
}

interface Props {
  /** Organization the event is created for; null in the admin cabinet (events without an organization). */
  organization: Organization | null;
  /** Admin: publishes directly instead of sending to moderation. */
  admin?: boolean;
  refs: ReferenceData;
  /** Prefilled city and categories for a new event. */
  defaults?: { cityId?: string; categoryIds?: string[] };
  /** Existing event when editing; undefined when creating. */
  event?: EventDetails;
  /** submitted: sent to moderation (organizer) or published (admin). */
  onSaved: (event: EventDetails, submitted: boolean) => void;
  onCancel: () => void;
}

const AUDIENCES = Object.keys(audienceLabel) as TargetAudience[];
const FORMATS = Object.keys(formatLabel) as EventFormat[];

export function EventForm({ organization, admin = false, refs, defaults, event, onSaved, onCancel }: Props) {
  const published = event?.publicationStatus === 'PUBLISHED';
  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [startAt, setStartAt] = useState(isoToLocalInput(event?.startAt));
  const [endAt, setEndAt] = useState(isoToLocalInput(event?.endAt));
  const [deadline, setDeadline] = useState(isoToLocalInput(event?.registrationDeadline));
  const [cityId, setCityId] = useState(event?.city?.id ?? defaults?.cityId ?? refs.cities[0]?.id ?? '');
  const [location, setLocation] = useState(event?.location ?? '');
  const [format, setFormat] = useState<EventFormat>(event?.format ?? 'OFFLINE');
  const [isFree, setIsFree] = useState(event?.isFree ?? true);
  const [price, setPrice] = useState(event && !event.isFree ? String(event.price) : '');
  const [hasCertificate, setHasCertificate] = useState(event?.hasCertificate ?? false);
  const [hasPrizes, setHasPrizes] = useState(event?.hasPrizes ?? false);
  const [sourceUrl, setSourceUrl] = useState(event?.sourceUrl ?? '');
  const [imageUrl, setImageUrl] = useState<string | null>(event?.imageUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [categoryIds, setCategoryIds] = useState<string[]>(event?.categories.map((c) => c.id) ?? defaults?.categoryIds ?? []);
  const [tagIds, setTagIds] = useState<string[]>(event?.tags.map((t) => t.id) ?? []);
  const [audiences, setAudiences] = useState<TargetAudience[]>(event?.targetAudiences ?? []);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onPosterChosen(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // allow choosing the same file again
    if (!file) return;
    setFieldErrors((prev) => ({ ...prev, imageUrl: '' }));
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFieldErrors((prev) => ({ ...prev, imageUrl: 'Подойдёт картинка JPEG, PNG или WebP' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((prev) => ({ ...prev, imageUrl: 'Файл больше 5 МБ' }));
      return;
    }
    setUploading(true);
    try {
      setImageUrl(await api.uploadImage(file));
    } catch (err) {
      setFieldErrors((prev) => ({
        ...prev,
        imageUrl: err instanceof ApiError ? err.message : 'Не удалось загрузить постер',
      }));
    } finally {
      setUploading(false);
    }
  }

  function toggle<T>(list: T[], value: T, set: (next: T[]) => void) {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (startAt && endAt && new Date(endAt) < new Date(startAt)) {
      errs.endAt = 'Окончание не может быть раньше начала';
    }
    if (deadline && startAt && new Date(deadline) > new Date(startAt)) {
      errs.registrationDeadline = 'Дедлайн регистрации должен быть не позже начала';
    }
    if (!isFree && !(Number(price) > 0)) {
      errs.price = 'Укажите стоимость больше нуля или отметьте «Бесплатно»';
    }
    if (!cityId) errs.cityId = 'Выберите город';
    return errs;
  }

  async function save(submitAfterSave: boolean) {
    const errs = validate();
    setFieldErrors(errs);
    setError(null);
    if (Object.keys(errs).length) return;

    const payload: EventPayload = {
      title: title.trim(),
      description: description.trim(),
      startAt: localInputToIso(startAt)!,
      endAt: localInputToIso(endAt)!,
      registrationDeadline: localInputToIso(deadline),
      cityId,
      location: location.trim() || null,
      format,
      price: isFree ? 0 : Number(price),
      currency: 'KZT',
      isFree,
      hasCertificate,
      hasPrizes,
      sourceUrl: sourceUrl.trim() || null,
      // '' tells the server to remove the poster; null would leave it unchanged on PATCH
      imageUrl: imageUrl ?? (event?.imageUrl ? '' : null),
      categoryIds,
      tagIds,
      targetAudiences: audiences,
    };

    setBusy(true);
    try {
      let saved = event
        ? await api.updateEvent(event.id, payload)
        : await api.createEvent(organization ? { ...payload, organizationId: organization.id } : payload);
      if (submitAfterSave && admin) {
        if (saved.publicationStatus !== 'PUBLISHED') saved = await api.publishEvent(saved.id);
      } else if (submitAfterSave) {
        saved = await api.submitEvent(saved.id);
      }
      onSaved(saved, submitAfterSave);
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setError(err.message);
      } else {
        setError('Сервер недоступен');
      }
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void save(false);
  }

  const fe = (key: string) => fieldErrors[key] && <span className="field-error">{fieldErrors[key]}</span>;

  return (
    <form className="card form-card" onSubmit={onSubmit}>
      <div className="form-header">
        <div>
          <h2>{event ? 'Редактирование мероприятия' : 'Новое мероприятие'}</h2>
          {organization ? (
            <p className="muted small">от имени «{organization.name}»</p>
          ) : admin ? (
            <p className="muted small">
              {published ? 'Опубликовано — изменения сразу появятся в приложении' : 'Без организации'}
            </p>
          ) : null}
        </div>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          ← К списку
        </button>
      </div>

      {event?.publicationStatus === 'REJECTED' && event.rejectionReason && (
        <div className="alert alert-error">
          <strong>Причина отклонения:</strong> {event.rejectionReason}
        </div>
      )}

      <fieldset>
        <legend>Основное</legend>
        <label className="field">
          <span>Название *</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={250} />
          {fe('title')}
        </label>
        <label className="field">
          <span>Описание *</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={6} />
          {fe('description')}
        </label>
        <div className="field">
          <span>Постер или обложка</span>
          <div className="poster-field">
            {imageUrl ? (
              <img className="poster-preview" src={imageUrl} alt="Постер" />
            ) : (
              <div className="poster-preview poster-empty">Нет постера</div>
            )}
            <div className="poster-actions">
              <label className={`btn btn-small ${uploading ? 'disabled' : ''}`}>
                {uploading ? 'Загрузка…' : imageUrl ? 'Заменить' : 'Загрузить'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  disabled={uploading}
                  onChange={(e) => void onPosterChosen(e.currentTarget)}
                />
              </label>
              {imageUrl && (
                <button type="button" className="btn btn-small btn-ghost" onClick={() => setImageUrl(null)} disabled={uploading}>
                  Убрать
                </button>
              )}
              <span className="muted small">JPEG, PNG или WebP до 5 МБ. Лучше вертикальный, 2:3 — например 1000×1500.</span>
            </div>
          </div>
          {fe('imageUrl')}
        </div>
      </fieldset>

      <fieldset>
        <legend>Дата и место</legend>
        <div className="grid-3">
          <label className="field">
            <span>Начало *</span>
            <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} required />
            {fe('startAt')}
          </label>
          <label className="field">
            <span>Окончание *</span>
            <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} required />
            {fe('endAt')}
          </label>
          <label className="field">
            <span>Дедлайн регистрации</span>
            <input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            {fe('registrationDeadline')}
          </label>
        </div>
        <div className="grid-3">
          <label className="field">
            <span>Формат *</span>
            <select value={format} onChange={(e) => setFormat(e.target.value as EventFormat)}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {formatLabel[f]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Город *</span>
            <select value={cityId} onChange={(e) => setCityId(e.target.value)} required>
              {refs.cities.length === 0 && <option value="">Нет городов</option>}
              {refs.cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {fe('cityId')}
          </label>
          <label className="field">
            <span>{format === 'ONLINE' ? 'Ссылка / платформа' : 'Адрес'}</span>
            <input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={500} />
            {fe('location')}
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Условия участия</legend>
        <div className="row-wrap">
          <label className="check">
            <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
            Бесплатно
          </label>
          {!isFree && (
            <label className="field inline-field">
              <span>Стоимость, ₸</span>
              <input type="number" min={1} step={1} value={price} onChange={(e) => setPrice(e.target.value)} />
            </label>
          )}
          <label className="check">
            <input type="checkbox" checked={hasCertificate} onChange={(e) => setHasCertificate(e.target.checked)} />
            Выдаётся сертификат
          </label>
          <label className="check">
            <input type="checkbox" checked={hasPrizes} onChange={(e) => setHasPrizes(e.target.checked)} />
            Есть призы
          </label>
        </div>
        {fe('price')}
        <label className="field">
          <span>Ссылка на регистрацию / источник</span>
          <input type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://" />
          {fe('sourceUrl')}
        </label>
      </fieldset>

      <fieldset>
        <legend>Аудитория и категории</legend>
        <div className="field">
          <span>Для кого</span>
          <div className="chips">
            {AUDIENCES.map((a) => (
              <button
                type="button"
                key={a}
                className={`chip ${audiences.includes(a) ? 'chip-on' : ''}`}
                onClick={() => toggle(audiences, a, setAudiences)}
              >
                {audienceLabel[a]}
              </button>
            ))}
          </div>
        </div>
        {refs.categories.length > 0 && (
          <div className="field">
            <span>Категории</span>
            <div className="chips">
              {refs.categories.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={`chip ${categoryIds.includes(c.id) ? 'chip-on' : ''}`}
                  onClick={() => toggle(categoryIds, c.id, setCategoryIds)}
                  title={c.description ?? undefined}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
        {refs.tags.length > 0 && (
          <div className="field">
            <span>Теги</span>
            <div className="chips">
              {refs.tags.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  className={`chip ${tagIds.includes(t.id) ? 'chip-on' : ''}`}
                  onClick={() => toggle(tagIds, t.id, setTagIds)}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </fieldset>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          Отмена
        </button>
        {!(admin && published) && (
          <button className="btn" disabled={busy || uploading}>
            Сохранить черновик
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy || uploading}
          onClick={(e) => {
            // run native required/min checks before submitting for review
            if (e.currentTarget.form?.reportValidity()) void save(true);
          }}
        >
          {busy
            ? 'Сохранение…'
            : admin
              ? published
                ? 'Сохранить изменения'
                : 'Сохранить и опубликовать'
              : 'Сохранить и отправить на модерацию'}
        </button>
      </div>
    </form>
  );
}
