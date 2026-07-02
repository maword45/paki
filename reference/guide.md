# Paki — Monorepo Breakdown

> Smart Parking Platform · Tanzania · Turborepo + pnpm workspaces

---

## Repository structure

```
paki/
├── apps/
│   ├── api-gateway/           # NestJS — routes, auth middleware, rate limiting
│   ├── auth-service/          # NestJS — JWT, sessions, RBAC
│   ├── tenant-service/        # NestJS — property & config management
│   ├── parking-service/       # NestJS — slot state engine
│   ├── cv-service/            # Python FastAPI — YOLOv8 inference
│   ├── reservation-service/   # NestJS — booking lifecycle
│   ├── payment-service/       # NestJS — mobile money integration
│   ├── notification-service/  # NestJS — push, SMS, in-app
│   ├── analytics-service/     # NestJS — reporting engine
│   ├── dashboard/             # Next.js 14 — operator web portal  ← you build this
│   └── mobile/                # Flutter — driver mobile app        ← you build this
├── packages/
│   ├── shared-types/          # Shared TypeScript interfaces & DTOs
│   ├── shared-utils/          # Shared utilities (date, money, geo)
│   └── eslint-config/         # Shared lint config
├── infra/
│   ├── terraform/             # IaC — Hetzner Cloud resources
│   ├── docker/                # Dockerfiles per service
│   └── k8s/                   # Kubernetes manifests (Phase 2)
├── docker-compose.yml         # Full local dev stack
└── turbo.json                 # Turborepo pipeline config
```

---

## Apps

### `dashboard/` — Operator portal

**Stack:** Next.js 14 · App Router · Tailwind CSS · shadcn/ui · WebSocket

The operator web portal. Consumes the REST API and the WebSocket gateway for live slot updates. Only accessible by operators, attendants, and admins.

**Key pages:**

| Route              | Purpose                                 |
| ------------------ | --------------------------------------- |
| `/`                | Live occupancy overview, alerts         |
| `/lots`            | Lot list, add/edit, slot grid           |
| `/lots/[id]/slots` | Slot map, polygon config, camera health |
| `/reservations`    | Booking table, QR validate              |
| `/payments`        | Transactions, refunds, reconciliation   |
| `/analytics`       | Charts, peak hours, revenue             |
| `/staff`           | Accounts, roles, permissions            |
| `/settings`        | Rates, webhooks, cameras                |

---

### `mobile/` — Driver app

**Stack:** Flutter 3.x · Dart · Riverpod · go_router · FCM

Driver-facing mobile app for iOS and Android. Booking flow: find lot → view slots → book → pay via mobile money → QR check-in.

**Key screens:**

| Screen            | Purpose                            |
| ----------------- | ---------------------------------- |
| `SplashScreen`    | Auth check, onboarding             |
| `MapScreen`       | Nearby lots, cluster markers       |
| `LotDetailScreen` | Slot grid, live availability count |
| `BookingScreen`   | Select slot, duration, confirm     |
| `PaymentScreen`   | Mobile money STK push              |
| `QRScreen`        | Active booking QR code             |
| `HistoryScreen`   | Past bookings, receipts            |
| `ProfileScreen`   | Account, vehicle, notifications    |

---

## Backend services

All services expose REST under `/api/v1`. The `api-gateway` is the single public entry point — it handles JWT validation, routing, rate limiting, and WebSocket upgrades. Services communicate asynchronously via RabbitMQ.

| Service                | Port  | Stack            | Responsibility                                                          |
| ---------------------- | ----- | ---------------- | ----------------------------------------------------------------------- |
| `api-gateway`          | :3000 | NestJS           | Public entry point, JWT middleware, WebSocket gateway, rate limiting    |
| `auth-service`         | :3001 | NestJS           | JWT issuance, refresh tokens, bcrypt, RBAC guards                       |
| `tenant-service`       | :3002 | NestJS           | Property onboarding, camera registration, zones, staff accounts         |
| `parking-service`      | :3003 | NestJS           | Slot state machine, Redis pub/sub, availability engine, overstay timers |
| `cv-service`           | :8000 | FastAPI (Python) | RTSP stream consumer, YOLOv8 inference, polygon slot matching           |
| `reservation-service`  | :3004 | NestJS           | Booking lifecycle, Redis slot lock, QR generation, expiry cron          |
| `payment-service`      | :3005 | NestJS           | Selcom / AzamPay / Pesapal, HMAC webhooks, ledger, refunds              |
| `notification-service` | :3006 | NestJS           | FCM push, Africa's Talking SMS, in-app alerts                           |
| `analytics-service`    | :3007 | NestJS           | Occupancy trends, revenue reports, peak-hour analysis, CSV export       |

### RabbitMQ event bus

```
slot.updated          →  parking-svc  →  Redis pub/sub  →  WebSocket broadcast
reservation.created   →  reserv-svc   →  payment-svc + notif-svc
payment.confirmed     →  payment-svc  →  reserv-svc + notif-svc + analyt-svc
reservation.expiring  →  reserv-svc (cron)  →  notif-svc
```

---

## Shared packages

### `packages/shared-types/`

Single source of truth for all TypeScript interfaces, Zod schemas, and enums. Imported by all NestJS services and the Next.js portal.

```ts
enum SlotStatus {
  AVAILABLE,
  OCCUPIED,
  RESERVED,
}
enum UserRole {
  DRIVER,
  OPERATOR,
  ATTENDANT,
  SUPER_ADMIN,
}

interface Lot {
  id;
  name;
  location;
  slots;
  tenantId;
}
interface Slot {
  id;
  lotId;
  status;
  polygon;
  label;
}
interface Reservation {
  id;
  slotId;
  userId;
  startAt;
  endAt;
  qrCode;
}
interface Payment {
  id;
  reservationId;
  amount;
  currency;
  provider;
  status;
}
```

### `packages/shared-utils/`

Shared pure utility functions used by all services and the portal.

- EAT timezone date formatting (via `date-fns-tz`)
- TZS currency formatting
- Tanzanian phone number normalisation
- Geographic distance calculation (Haversine)
- Pagination cursor builders

### `packages/eslint-config/`

Shared ESLint config with TypeScript strict rules, import ordering, NestJS-aware rules, and Prettier integration. Applied via `extends` in each workspace's `package.json`.

---

## Infrastructure

### `infra/docker/`

One Dockerfile per service. Multi-stage builds:

1. `deps` — install all dependencies
2. `build` — compile TypeScript
3. `prod` — copy dist, run as non-root, define `HEALTHCHECK`

Node services use `node:20-alpine`. The cv-service uses `python:3.11-slim`.

### `infra/terraform/`

Hetzner Cloud infrastructure as code. Provisions:

- Compute nodes (CX21 for services, CX31 for cv-service)
- Managed PostgreSQL 15 cluster
- Redis 7
- Object storage (swap MinIO for Hetzner Object Storage in prod)
- Private network, firewall rules, DNS

### `infra/k8s/` _(Phase 2)_

Kubernetes manifests for production scale-out:

- Deployments with CPU/memory resource limits
- HPA (autoscale) for `api-gateway` and `parking-service`
- Ingress with Cert-Manager TLS
- Sealed Secrets for credential management

---

## Local development

`docker-compose.yml` spins up the full stack with one command:

```bash
docker compose up
```

**Services started:**

| Container              | Port(s)            | Notes                        |
| ---------------------- | ------------------ | ---------------------------- |
| `postgres`             | :5432              | postgres:15-alpine           |
| `redis`                | :6379              | redis:7-alpine               |
| `rabbitmq`             | :5672 / :15672     | management UI on :15672      |
| `minio`                | :9000 / :9001      | S3-compatible object store   |
| All 9 backend services | :3000–:3007, :8000 | Hot reload via volume mounts |

---

## Port map

| Port   | Service                | Stack            |
| ------ | ---------------------- | ---------------- |
| :3000  | api-gateway            | NestJS           |
| :3001  | auth-service           | NestJS           |
| :3002  | tenant-service         | NestJS           |
| :3003  | parking-service        | NestJS           |
| :3004  | reservation-service    | NestJS           |
| :3005  | payment-service        | NestJS           |
| :3006  | notification-service   | NestJS           |
| :3007  | analytics-service      | NestJS           |
| :8000  | cv-service             | FastAPI / Python |
| :5432  | PostgreSQL 15          | DB               |
| :6379  | Redis 7                | Cache / pub-sub  |
| :5672  | RabbitMQ (AMQP)        | Message broker   |
| :15672 | RabbitMQ management UI | Dev only         |
| :9000  | MinIO                  | Object storage   |

---

## What you're building

The backend services, shared packages, and infra are already specified. Your focus is the two client apps:

1. **`apps/dashboard/`** — Next.js 14 operator portal. Consumes REST + WebSocket. Start with the live occupancy grid on `/lots/[id]/slots` — it's the core value driver for operators.

2. **`apps/mobile/`** — Flutter driver app. The booking flow (MapScreen → BookingScreen → PaymentScreen → QRScreen) is the critical path. Build and test that end-to-end first.

Both apps share types from `packages/shared-types` — define your DTOs there before writing any API calls.
