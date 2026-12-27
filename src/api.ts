import { CABINET_TEXTS } from './cabinetTexts';
import { getLang } from './i18n';
import type {
  AuthResponse,
  Category,
  City,
  EventDetails,
  EventPayload,
  EventSummary,
  Organization,
  PublicationStatus,
  Tag,
} from './types';

const BASE = '/api/v1';
const SESSION_KEY = 'eventhub.session';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// ---- session storage -------------------------------------------------------

let session: AuthResponse | null = readSession();
const listeners = new Set<(s: AuthResponse | null) => void>();

function readSession(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthResponse) : null;
  } catch {
    return null;
  }
}

function setSession(next: AuthResponse | null) {
  session = next;
  if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next));
  else localStorage.removeItem(SESSION_KEY);
  listeners.forEach((l) => l(next));
}

export function getSession() {
  return session;
}

export function onSessionChange(listener: (s: AuthResponse | null) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// ---- request core ----------------------------------------------------------

async function parseError(res: Response): Promise<ApiError> {
  let message = CABINET_TEXTS[getLang()].errorCode(res.status);
  let fieldErrors: Record<string, string> = {};
  try {
    const body = await res.json();
    if (body?.message) message = body.message;
    if (body?.validationErrors) fieldErrors = body.validationErrors;
  } catch {
    // non-JSON error body
  }
  if (res.status === 403 && message === CABINET_TEXTS[getLang()].errorCode(res.status)) {
    message = CABINET_TEXTS[getLang()].forbidden;
  }
  return new ApiError(res.status, message, fieldErrors);
}

let refreshInFlight: Promise<boolean> | null = null;

/** Exchanges the refresh token for a new pair. Concurrent 401s share one refresh call. */
function refreshTokens(): Promise<boolean> {
  if (!session?.refreshToken) return Promise.resolve(false);
  refreshInFlight ??= (async () => {
    try {
      const res = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: session!.refreshToken }),
      });
      if (!res.ok) {
        await res.text().catch(() => undefined);
        return false;
      }
      setSession((await res.json()).data as AuthResponse);
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

/** Sends a picture as multipart field "file" (the browser sets the boundary). */
async function uploadFile(file: File, retry = true): Promise<string> {
  const headers: Record<string, string> = { 'Accept-Language': getLang() };
  if (session) headers.Authorization = `Bearer ${session.accessToken}`;
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${BASE}/organizer/uploads`, { method: 'POST', headers, body: form });
  if (res.status === 401 && session && retry) {
    await res.text().catch(() => undefined);
    if (await refreshTokens()) return uploadFile(file, false);
    setSession(null);
    throw new ApiError(401, CABINET_TEXTS[getLang()].sessionExpired);
  }
  if (res.status === 413) {
    await res.text().catch(() => undefined);
    throw new ApiError(413, CABINET_TEXTS[getLang()].fileTooBig);
  }
  if (!res.ok) throw await parseError(res);
  return ((await res.json()).data as { url: string }).url;
}

async function request<T>(method: string, path: string, body?: unknown, retry = true): Promise<T> {
  const headers: Record<string, string> = { 'Accept-Language': getLang() };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (session) headers.Authorization = `Bearer ${session.accessToken}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && session && retry) {
    // drain the unused 401 body, otherwise the browser keeps the request open
    await res.text().catch(() => undefined);
    if (await refreshTokens()) return request<T>(method, path, body, false);
    setSession(null); // refresh token expired or revoked — back to the login screen
    throw new ApiError(401, CABINET_TEXTS[getLang()].sessionExpired);
  }
  if (!res.ok) throw await parseError(res);

  const json = await res.json();
  return json.data as T;
}

// ---- endpoints -------------------------------------------------------------

export const api = {
  async login(email: string, password: string) {
    setSession(await request<AuthResponse>('POST', '/auth/login', { email, password }));
  },

  async register(fullName: string, email: string, password: string) {
    setSession(
      await request<AuthResponse>('POST', '/auth/register', {
        fullName,
        email,
        password,
        preferredLanguage: getLang(),
      }),
    );
  },

  async logout() {
    const refreshToken = session?.refreshToken;
    setSession(null);
    if (refreshToken) {
      // best effort: revoke the refresh token server-side
      await request('POST', '/auth/logout', { refreshToken }, false).catch(() => undefined);
    }
  },

  myOrganizations: () => request<Organization[]>('GET', '/organizations/me'),
  createOrganization: (data: { name: string; description: string; contacts: string | null }) =>
    request<Organization>('POST', '/organizations', data),

  /** Published upcoming and ongoing events for the public landing page, soonest first. */
  upcomingEvents: async (size: number) =>
    (
      await request<{ content: EventSummary[] }>(
        'GET',
        `/events?activeFrom=${encodeURIComponent(new Date().toISOString())}&size=${size}&sort=startAt,asc`,
      )
    ).content,

  cities: () => request<City[]>('GET', '/cities'),
  categories: () => request<Category[]>('GET', '/categories'),
  tags: () => request<Tag[]>('GET', '/tags'),

  organizationEvents: (organizationId: string) =>
    request<EventSummary[]>('GET', `/organizer/events?organizationId=${encodeURIComponent(organizationId)}`),
  eventDetails: (id: string) => request<EventDetails>('GET', `/events/${id}`),
  createEvent: (payload: EventPayload) => request<EventDetails>('POST', '/organizer/events', payload),
  updateEvent: (id: string, payload: EventPayload) =>
    request<EventDetails>('PATCH', `/organizer/events/${id}`, payload),
  submitEvent: (id: string) => request<EventDetails>('POST', `/organizer/events/${id}/submit`),
  // ---- admin: every event, publish at once, take down, delete
  adminEvents: (filter: { status: PublicationStatus | null; cityId: string | null; categoryId: string | null }, query: string) => {
    const params = new URLSearchParams({ size: '100' });
    if (filter.status) params.set('status', filter.status);
    if (filter.cityId) params.set('cityId', filter.cityId);
    if (filter.categoryId) params.set('categoryId', filter.categoryId);
    if (query.trim()) params.set('q', query.trim());
    return request<{ content: EventSummary[]; totalElements: number }>('GET', `/admin/events?${params}`);
  },
  /** Events per city, and per category within cityId (all statuses). */
  adminEventCounts: (cityId: string | null) =>
    request<{ total: number; cities: Record<string, number>; categories: Record<string, number> }>(
      'GET',
      `/admin/events/counts${cityId ? `?cityId=${encodeURIComponent(cityId)}` : ''}`,
    ),
  publishEvent: (id: string) => request<EventDetails>('POST', `/admin/events/${id}/publish`),
  unpublishEvent: (id: string) => request<EventDetails>('POST', `/admin/events/${id}/unpublish`),
  deleteEvent: (id: string) => request<null>('DELETE', `/admin/events/${id}`),
  /** Uploads a poster (JPEG, PNG or WebP up to 5 MB) and returns its URL. */
  uploadImage: (file: File) => uploadFile(file),
};
