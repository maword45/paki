import { z } from 'zod';

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum SlotStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE',
}

export enum UserRole {
  DRIVER = 'DRIVER',
  OPERATOR = 'OPERATOR',
  ATTENDANT = 'ATTENDANT',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum ReservationStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  NO_SHOW = 'NO_SHOW',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentProvider {
  SELCOM = 'SELCOM',
  AZAMPAY = 'AZAMPAY',
  PESAPAL = 'PESAPAL',
}

export enum NotificationType {
  PUSH = 'PUSH',
  SMS = 'SMS',
  IN_APP = 'IN_APP',
}

export enum EventType {
  SLOT_UPDATED = 'slot.updated',
  RESERVATION_CREATED = 'reservation.created',
  RESERVATION_EXPIRING = 'reservation.expiring',
  PAYMENT_CONFIRMED = 'payment.confirmed',
  PAYMENT_FAILED = 'payment.failed',
}

// ─── Core Interfaces ─────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  currency: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Polygon {
  points: GeoPoint[];
}

export interface Lot {
  id: string;
  tenantId: string;
  name: string;
  address: string;
  location: GeoPoint;
  totalSlots: number;
  availableSlots: number;
  hourlyRate: number;
  currency: string;
  timezone: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Slot {
  id: string;
  lotId: string;
  label: string;
  status: SlotStatus;
  polygon: Polygon;
  cameraId?: string;
  floor?: number;
  zone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Camera {
  id: string;
  lotId: string;
  name: string;
  rtspUrl: string;
  isActive: boolean;
  lastHeartbeat?: Date;
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vehicle {
  id: string;
  userId: string;
  plate: string;
  make?: string;
  model?: string;
  color?: string;
}

export interface Reservation {
  id: string;
  slotId: string;
  userId: string;
  lotId: string;
  vehicleId?: string;
  status: ReservationStatus;
  startAt: Date;
  endAt: Date;
  qrCode: string;
  totalAmount: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  reservationId: string;
  userId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  providerRef?: string;
  providerResponse?: Record<string, unknown>;
  failureReason?: string;
  refundedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  readAt?: Date;
  createdAt: Date;
}

// ─── Event Payloads (RabbitMQ) ───────────────────────────────────────────────

export interface SlotUpdatedEvent {
  type: EventType.SLOT_UPDATED;
  slotId: string;
  lotId: string;
  status: SlotStatus;
  timestamp: Date;
}

export interface ReservationCreatedEvent {
  type: EventType.RESERVATION_CREATED;
  reservationId: string;
  userId: string;
  slotId: string;
  lotId: string;
  startAt: Date;
  endAt: Date;
  totalAmount: number;
  currency: string;
}

export interface PaymentConfirmedEvent {
  type: EventType.PAYMENT_CONFIRMED;
  paymentId: string;
  reservationId: string;
  userId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
}

export type PakiEvent = SlotUpdatedEvent | ReservationCreatedEvent | PaymentConfirmedEvent;

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

export const GeoPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const PolygonSchema = z.object({
  points: z.array(GeoPointSchema).min(3),
});

export const CreateLotSchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().min(5).max(255),
  location: GeoPointSchema,
  hourlyRate: z.number().positive(),
  currency: z.string().length(3).default('TZS'),
  timezone: z.string().default('Africa/Dar_es_Salaam'),
});

export const CreateSlotSchema = z.object({
  lotId: z.string().uuid(),
  label: z.string().min(1).max(20),
  polygon: PolygonSchema,
  cameraId: z.string().uuid().optional(),
  floor: z.number().int().optional(),
  zone: z.string().optional(),
});

export const CreateReservationSchema = z.object({
  slotId: z.string().uuid(),
  lotId: z.string().uuid(),
  vehicleId: z.string().uuid().optional(),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
});

export const RegisterSchema = z.object({
  email: z.string().email(),
  phone: z.string().regex(/^\+?255\d{9}$/, 'Must be a valid Tanzanian number'),
  password: z.string().min(8),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// ─── API Response wrappers ───────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    nextCursor?: string;
  };
}

export interface ApiError {
  success: false;
  error: string;
  statusCode: number;
  details?: Record<string, string[]>;
}

// ─── WebSocket events ────────────────────────────────────────────────────────

export interface WsSlotUpdate {
  event: 'slot.updated';
  lotId: string;
  slotId: string;
  status: SlotStatus;
  availableCount: number;
  timestamp: string;
}

export interface WsReservationUpdate {
  event: 'reservation.updated';
  reservationId: string;
  status: ReservationStatus;
}

export type WsMessage = WsSlotUpdate | WsReservationUpdate;
