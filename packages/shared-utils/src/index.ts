import { format, parseISO } from 'date-fns';
import { formatInTimeZone, toZonedTime } from 'date-fns-tz';

// ─── Constants ───────────────────────────────────────────────────────────────

export const EAT_TIMEZONE = 'Africa/Dar_es_Salaam';
export const DEFAULT_CURRENCY = 'TZS';
export const EARTH_RADIUS_KM = 6371;

// ─── Date / Time (EAT) ───────────────────────────────────────────────────────

/**
 * Format a date in East Africa Time (UTC+3)
 */
export function formatEAT(date: Date | string, fmt = 'dd MMM yyyy, HH:mm'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatInTimeZone(d, EAT_TIMEZONE, fmt);
}

/**
 * Convert a UTC date to EAT Date object
 */
export function toEAT(date: Date | string): Date {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return toZonedTime(d, EAT_TIMEZONE);
}

/**
 * Format date as short date string in EAT
 */
export function formatEATDate(date: Date | string): string {
  return formatEAT(date, 'dd MMM yyyy');
}

/**
 * Format date as time string in EAT
 */
export function formatEATTime(date: Date | string): string {
  return formatEAT(date, 'HH:mm');
}

/**
 * Format a duration in minutes to human-readable string
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/**
 * Calculate duration in minutes between two dates
 */
export function durationMinutes(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / 60000);
}

/**
 * Format a local ISO string for display in EAT timezone
 */
export function toISOStringEAT(date: Date): string {
  return formatInTimeZone(date, EAT_TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssxxx");
}

// ─── Currency (TZS) ──────────────────────────────────────────────────────────

/**
 * Format an amount in TZS currency
 * e.g. 5000 → "TZS 5,000"
 */
export function formatTZS(amount: number, currency = DEFAULT_CURRENCY): string {
  return new Intl.NumberFormat('sw-TZ', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a number with thousand separators
 */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-TZ').format(n);
}

/**
 * Calculate parking cost
 */
export function calculateParkingCost(hourlyRate: number, startAt: Date, endAt: Date): number {
  const minutes = durationMinutes(startAt, endAt);
  const hours = minutes / 60;
  return Math.ceil(hourlyRate * hours);
}

// ─── Phone Number (Tanzania) ─────────────────────────────────────────────────

/**
 * Normalise a Tanzanian phone number to E.164 format (+255XXXXXXXXX)
 * Accepts: 07XXXXXXXX, 255XXXXXXXXX, +255XXXXXXXXX, 6XXXXXXXX
 */
export function normalisePhone(raw: string): string {
  const cleaned = raw.replace(/\D/g, '');

  if (cleaned.startsWith('255') && cleaned.length === 12) {
    return `+${cleaned}`;
  }
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    return `+255${cleaned.slice(1)}`;
  }
  if ((cleaned.startsWith('6') || cleaned.startsWith('7')) && cleaned.length === 9) {
    return `+255${cleaned}`;
  }
  throw new Error(`Cannot normalise phone number: ${raw}`);
}

/**
 * Validate a Tanzanian phone number
 */
export function isValidTanzanianPhone(phone: string): boolean {
  try {
    const normalised = normalisePhone(phone);
    return /^\+255[67]\d{8}$/.test(normalised);
  } catch {
    return false;
  }
}

/**
 * Mask a phone number for display: +255 6XX XXX XXX → +255 6** *** 789
 */
export function maskPhone(phone: string): string {
  const n = normalisePhone(phone);
  return `${n.slice(0, 7)}****${n.slice(-3)}`;
}

// ─── Geographic / Haversine ──────────────────────────────────────────────────

/**
 * Calculate the great-circle distance between two points in kilometres
 */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Format a distance for display
 * < 1 km → "850 m", >= 1 km → "3.2 km"
 */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Sort an array of items by distance from a reference point
 */
export function sortByDistance<T extends { location: { lat: number; lng: number } }>(
  items: T[],
  refLat: number,
  refLng: number,
): T[] {
  return [...items].sort((a, b) => {
    const da = haversineKm(refLat, refLng, a.location.lat, a.location.lng);
    const db = haversineKm(refLat, refLng, b.location.lat, b.location.lng);
    return da - db;
  });
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

/**
 * Build pagination meta from count and params
 */
export function buildPaginationMeta(
  total: number,
  params: PaginationParams,
): {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
} {
  const totalPages = Math.ceil(total / params.limit);
  return {
    total,
    page: params.page,
    limit: params.limit,
    totalPages,
    hasPreviousPage: params.page > 1,
    hasNextPage: params.page < totalPages,
  };
}

/**
 * Build a cursor from a record ID + timestamp
 */
export function buildCursor(id: string, createdAt: Date): string {
  return Buffer.from(`${id}:${createdAt.getTime()}`).toString('base64');
}

/**
 * Parse a cursor back to { id, timestamp }
 */
export function parseCursor(cursor: string): { id: string; timestamp: number } {
  const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
  const [id, ts] = decoded.split(':');
  return { id, timestamp: parseInt(ts, 10) };
}

// ─── Misc ────────────────────────────────────────────────────────────────────

/**
 * Generate a short random alphanumeric code (for QR seeds, booking refs)
 */
export function generateCode(length = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
