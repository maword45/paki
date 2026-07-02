# Paki — Smart Parking Platform (Tanzania)

Paki is a comprehensive, microservice-based smart parking platform tailored for Tanzania. It utilizes Computer Vision (YOLOv8) to track real-time parking lot occupancy, integrates local Tanzanian payment channels (Selcom, AzamPay, Pesapal), provides a Next.js operator/admin dashboard, and features a Flutter-based driver companion app.

---

## 🏗️ Repository Architecture

This repository is organized as a monorepo managed with **Turborepo** and **pnpm workspaces**:

```text
paki/
├── apps/
│   ├── api-gateway/           # NestJS — Public gateway, rate limiting, WebSockets
│   ├── auth-service/          # NestJS — JWT, sessions, RBAC
│   ├── tenant-service/        # NestJS — Property onboarding, staff, camera configs
│   ├── parking-service/       # NestJS — Real-time slot occupancy engine
│   ├── cv-service/            # Python FastAPI — YOLOv8 vehicle detection & slot matching
│   ├── reservation-service/   # NestJS — Booking, slot locking, expiration crons
│   ├── payment-service/       # NestJS — Selcom, AzamPay, and Pesapal integrations
│   ├── notification-service/  # NestJS — Africa's Talking SMS, FCM push notifications
│   ├── analytics-service/     # NestJS — Occupancy trends & revenue reports
│   ├── dashboard/             # Next.js 14 — Operator portal (runs on port :4000)
│   ├── admin/                 # Next.js 14 — Admin portal (runs on port :4001)
│   └── mobile/                # Flutter 3.x — Driver mobile companion app
├── packages/
│   ├── shared-types/          # Shared TypeScript interfaces & Zod schemas
│   ├── shared-utils/          # Shared EAT timezone, TZS money, and geo utilities
│   └── eslint-config/         # Shared ESLint configuration
├── infra/
│   ├── terraform/             # IaC — Hetzner Cloud infrastructure
│   ├── docker/                # Production Dockerfiles for services
│   └── k8s/                   # Kubernetes manifests
├── docker-compose.yml         # Full local development stack (database, cache, broker, etc.)
└── turbo.json                 # Turborepo task pipeline configuration
```

---

## 🪟 Windows Installation Guide

This guide describes how to set up the entire development stack on a **Windows 10/11** machine.

### 1. Prerequisites

Before starting, install the following tools on Windows:

- **Git for Windows**: Download from [git-scm.com](https://git-scm.com/).
- **Docker Desktop**: Required to run PostgreSQL, Redis, RabbitMQ, and MinIO. Download from [docker.com](https://www.docker.com/products/docker-desktop/).
  - _Note:_ Ensure the **WSL 2 backend** is enabled in Docker settings.
- **Node.js (v20 or higher)**: Download the LTS installer from [nodejs.org](https://nodejs.org/).
- **pnpm (v9 or higher)**: Install via NPM after installing Node.js:
  ```powershell
  npm install -g pnpm
  ```
- **Python (v3.11)**: Required for the Computer Vision (`cv-service`). Download from [python.org](https://www.python.org/).
  - _Important:_ Check the box **"Add Python to PATH"** during installation.
- **Flutter SDK (v3.x)**: Required for the `mobile` app. Follow the [Flutter Windows install guide](https://docs.flutter.dev/get-started/install/windows).

---

### 2. Initial Repository Setup

1.  Open **PowerShell** or **Git Bash** as Administrator and clone the repository:
    ```powershell
    git clone <repository-url>
    cd paki
    ```
2.  Enable long paths in Git (highly recommended for Windows monorepos with nested `node_modules`):
    ```powershell
    git config --global core.longpaths true
    ```

---

### 3. Environment Configuration

1.  In the root directory, copy the example environment file to `.env`:
    ```powershell
    copy .env.example .env
    ```
2.  Open the newly created `.env` file and review/update the configuration:
    - For local Windows host development, keep `localhost` as the hosts (e.g., `POSTGRES_HOST=localhost`).
    - Provide dummy keys for local testing, or request dev keys from the team for payment channels (Selcom, AzamPay) and notification services (Africa's Talking, Firebase).

---

### 4. Running Infrastructure Services (Docker)

1.  Make sure **Docker Desktop** is open and running on your machine.
2.  Start the infrastructure services (PostgreSQL, Redis, RabbitMQ, MinIO) in the background:
    ```powershell
    docker compose up -d postgres redis rabbitmq minio
    ```
3.  Verify that the containers are healthy:
    ```powershell
    docker compose ps
    ```

---

### 5. Running the Backend & Web Applications

1.  Install Node.js dependencies for the workspace:
    ```powershell
    pnpm install
    ```
2.  Compile the shared packages (such as `shared-types` and `shared-utils`):
    ```powershell
    pnpm build
    ```
3.  Start all backend microservices and Next.js portals in development mode:
    ```powershell
    pnpm dev
    ```

    - The `api-gateway` will run at `http://localhost:3000`
    - The operator `dashboard` will run at `http://localhost:4000`
    - The `admin` portal will run at `http://localhost:4001`

---

### 6. Setting Up `cv-service` (Python)

If you prefer to run the Computer Vision service locally (instead of inside Docker) to utilize local hardware or verify stream polygon matching:

1.  Navigate to the computer vision service:
    ```powershell
    cd apps/cv-service
    ```
2.  Create a Python virtual environment:
    ```powershell
    python -m venv venv
    ```
3.  Activate the virtual environment:
    - In **PowerShell**:
      ```powershell
      .\venv\Scripts\Activate.ps1
      ```
    - In **Git Bash** / **WSL**:
      ```bash
      source venv/Scripts/activate
      ```
4.  Upgrade `pip` and install dependencies:
    ```powershell
    python -m pip install --upgrade pip
    pip install -r requirements.txt
    ```
5.  Start the service using Uvicorn:
    ```powershell
    uvicorn main:app --host 127.0.0.1 --port 8000 --reload
    ```

---

### 7. Setting Up `mobile` (Flutter)

1.  Navigate to the mobile application directory:
    ```powershell
    cd apps/mobile
    ```
2.  Fetch Dart and Flutter packages:
    ```powershell
    flutter pub get
    ```
3.  Ensure your target device (Android Emulator, iOS Simulator, physical device, or Chrome) is running:
    ```powershell
    flutter devices
    ```
4.  Launch the mobile application:
    ```powershell
    flutter run
    ```

---

## 🛠️ Windows Troubleshooting

### 1. PowerShell Script Execution Error

If you receive an error about scripts being disabled when trying to run `pnpm` or activate Python's virtual environment (`Activate.ps1` is not digitally signed):
Run this in PowerShell to bypass the restriction for the current process:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### 2. WSL2 / Docker Port Conflict

If ports like `5432` or `6379` are already in use by local services running on Windows (such as a local installation of PostgreSQL or Redis), you can stop the local services first:

```powershell
# Stop local PostgreSQL service
net stop postgresql-x64-15

# Stop local Redis service
net stop redis
```

Alternatively, change the external port mapping in the `ports` block of [docker-compose.yml](file:///Users/mac/Desktop/ibrA/Solutions/paki/docker-compose.yml).

### 3. YOLO Model Downloader Timeout

When the `cv-service` starts for the first time, it attempts to download `yolov8n.pt` from Ultralytics servers. If it hangs or times out:

1. Download the file manually from the Ultralytics repo: [yolov8n.pt](https://github.com/ultralytics/assets/releases/download/v8.3.0/yolov8n.pt)
2. Place it in `apps/cv-service/models/yolov8n.pt` (create the `models` folder if it doesn't exist).
