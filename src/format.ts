import { CABINET_TEXTS } from './cabinetTexts';
import { getLang, LOCALE } from './i18n';
import type { EventFormat, PublicationStatus, TargetAudience, VerificationStatus } from './types';

// Labels follow the current language; components re-render on a language change (useLang / useCT).
const labels = <K extends string>(pick: (l: (typeof CABINET_TEXTS)['ru']) => Record<K, string>) =>
  new Proxy({} as Record<K, string>, { get: (_, key) => pick(CABINET_TEXTS[getLang()])[key as K] });

export const publicationStatusLabel = labels<PublicationStatus>((l) => l.status);
export const verificationStatusLabel = labels<VerificationStatus>((l) => l.verification);
export const formatLabel = labels<EventFormat>((l) => l.format);
export const audienceLabel = labels<TargetAudience>((l) => l.audience);

export const FORMATS: EventFormat[] = ['OFFLINE', 'ONLINE', 'HYBRID'];
export const AUDIENCES: TargetAudience[] = ['SCHOOL', 'STUDENT', 'SPECIALIST', 'ENTREPRENEUR', 'ALL'];

/** Only drafts and rejected events can be changed; the rest are under or past moderation. */
export function isEditable(status: PublicationStatus) {
  return status === 'DRAFT' || status === 'REJECTED';
}

/** 2000 → "2 000 ₸"; free events → "Бесплатно" (in the current language). */
export function formatPrice(isFree: boolean, price: number, currency: string) {
  if (isFree) return CABINET_TEXTS[getLang()].free;
  const money = new Intl.NumberFormat(LOCALE[getLang()], { maximumFractionDigits: 0 });
  return `${money.format(price)} ${currency === 'KZT' ? '₸' : currency}`;
}

const dateTimeFmt = () =>
  new Intl.DateTimeFormat(LOCALE[getLang()], { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function formatDateTime(iso: string) {
  return dateTimeFmt().format(new Date(iso));
}

export function formatRange(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const fmt = dateTimeFmt();
  if (start.toDateString() === end.toDateString()) {
    const time = new Intl.DateTimeFormat(LOCALE[getLang()], { hour: '2-digit', minute: '2-digit' });
    return `${fmt.format(start)} – ${time.format(end)}`;
  }
  return `${fmt.format(start)} – ${fmt.format(end)}`;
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
