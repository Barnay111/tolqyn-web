// Mirrors the backend DTOs in kz.eventhub.*.dto

export type UserRole = 'ROLE_USER' | 'ROLE_ORGANIZER' | 'ROLE_MODERATOR' | 'ROLE_ADMIN';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: string;
  email: string;
  fullName: string;
  roles: UserRole[];
}

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface Organization {
  id: string;
  name: string;
  description: string;
  contacts: string | null;
  verificationStatus: VerificationStatus;
  createdById: string;
  createdAt: string;
}

export interface City {
  id: string;
  name: string;
  code: string;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  description: string | null;
}

export interface Tag {
  id: string;
  name: string;
}

export type EventFormat = 'OFFLINE' | 'ONLINE' | 'HYBRID';
export type PublicationStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED';
export type EventStatus = 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';
export type TargetAudience = 'SCHOOL' | 'STUDENT' | 'SPECIALIST' | 'ENTREPRENEUR' | 'ALL';

export interface EventSummary {
  id: string;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  registrationDeadline: string | null;
  city: City | null;
  organizationName: string | null;
  organizationId: string | null;
  location: string | null;
  format: EventFormat;
  price: number;
  currency: string;
  isFree: boolean;
  hasCertificate: boolean;
  hasPrizes: boolean;
  publicationStatus: PublicationStatus;
  eventStatus: EventStatus;
  categories: Category[];
  tags: Tag[];
  targetAudiences: TargetAudience[];
  /** Poster or cover picture; null when there is none. */
  imageUrl: string | null;
  publishedAt: string | null;
}

export interface EventDetails extends Omit<EventSummary, 'organizationName' | 'organizationId'> {
  organization: Organization | null;
  sourceUrl: string | null;
  rejectionReason: string | null;
  createdById: string;
  createdAt: string;
}

/** Body for POST /organizer/events and PATCH /organizer/events/{id}. */
export interface EventPayload {
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  registrationDeadline: string | null;
  cityId: string;
  organizationId?: string;
  location: string | null;
  format: EventFormat;
  price: number;
  currency: string;
  isFree: boolean;
  hasCertificate: boolean;
  hasPrizes: boolean;
  sourceUrl: string | null;
  /** Poster URL from api.uploadImage; null removes the poster. */
  imageUrl: string | null;
  categoryIds: string[];
  tagIds: string[];
  targetAudiences: TargetAudience[];
}
