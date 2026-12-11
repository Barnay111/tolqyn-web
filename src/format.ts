import type { EventFormat, PublicationStatus, TargetAudience, VerificationStatus } from './types';

export const publicationStatusLabel: Record<PublicationStatus, string> = {
  DRAFT: 'Черновик',
  PENDING_REVIEW: 'На модерации',
  PUBLISHED: 'Опубликовано',
  REJECTED: 'Отклонено',
  ARCHIVED: 'В архиве',
};

export const verificationStatusLabel: Record<VerificationStatus, string> = {
  PENDING: 'На проверке',
  VERIFIED: 'Подтверждена',
  REJECTED: 'Отклонена',
};

export const formatLabel: Record<EventFormat, string> = {
  OFFLINE: 'Офлайн',
  ONLINE: 'Онлайн',
  HYBRID: 'Гибрид',
};

export const audienceLabel: Record<TargetAudience, string> = {
  SCHOOL: 'Школьники',
  STUDENT: 'Студенты',
  SPECIALIST: 'Специалисты',
  ENTREPRENEUR: 'Предприниматели',
  ALL: 'Все',
};

/** Only drafts and rejected events can be changed; the rest are under or past moderation. */
export function isEditable(status: PublicationStatus) {
  return status === 'DRAFT' || status === 'REJECTED';
}

const moneyFmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

/** 2000 → "2 000 ₸"; free events → "Бесплатно". */
export function formatPrice(isFree: boolean, price: number, currency: string) {
  if (isFree) return 'Бесплатно';
  return `${moneyFmt.format(price)} ${currency === 'KZT' ? '₸' : currency}`;
}

const dateTimeFmt = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDateTime(iso: string) {
  return dateTimeFmt.format(new Date(iso));
}

export function formatRange(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) {
    const time = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });
    return `${dateTimeFmt.format(start)} – ${time.format(end)}`;
  }
  return `${dateTimeFmt.format(start)} – ${dateTimeFmt.format(end)}`;
}

/** ISO instant → value for <input type="datetime-local"> in the browser's time zone. */
export function isoToLocalInput(iso: string | null | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> value → ISO instant (UTC), or null when empty. */
export function localInputToIso(value: string) {
  return value ? new Date(value).toISOString() : null;
}
