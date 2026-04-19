# DocAuth: Digital Asset Protection System

DocAuth is a state-of-the-art platform designed to protect digital media through AI-powered fingerprinting, dynamic watermarking, and automated piracy detection.

## 🏗 Architecture Overview

The system is built as a microservices-based monorepo:

1.  **Frontend (`client/`)**: Next.js 16 + Tailwind CSS + Framer Motion. Provides a premium glassmorphism-based user interface.
2.  **Backend (`server/`)**: Node.js + Express + Prisma + BullMQ. Orchestrates authentication, asset management, and background tasks.
3.  **AI Service (`ai-service/`)**: Python + FastAPI + OpenCV + ImageHash. Performs perceptual hashing and dynamic watermarking logic.
4.  **Database & Queue**: PostgreSQL for persistent data and Redis for the BullMQ task queue.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- Docker & Docker Compose
- npm or pnpm

### 2. Infrastructure Setup
Spin up the database and Redis cache:
```bash
docker compose up -d
```
*Note: Postgres runs on port `5433` and Redis on `6380` to avoid local conflicts.*

### 3. Backend Setup (`server/`)
```bash
cd server
npm install
npx prisma migrate dev --name init
npm run dev
```

### 4. AI Service Setup (`ai-service/`)
```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8000
```

### 5. Frontend Setup (`client/`)
```bash
cd client
npm install
npm run dev
```

---

## 📂 File Structure

```text
docauth/
├── client/                # Next.js Frontend
│   ├── src/app/           # App Router pages (Dashboard, Upload, Alerts)
│   ├── src/components/    # Reusable UI components
│   ├── src/context/       # Auth state management
│   └── src/lib/           # API utilities (Axios interceptors)
├── server/                # Express Backend
│   ├── src/controllers/   # Business logic (Auth, Assets, Alerts)
│   ├── src/routes/        # API route definitions
│   ├── src/jobs/          # BullMQ worker & hashing queue
│   ├── src/middleware/    # JWT Auth & Multer upload logic
│   └── prisma/            # Database schema
├── ai-service/            # Python AI Microservice
│   └── main.py            # FastAPI endpoints for hashing & watermarking
├── uploads/               # Local storage for media files
└── docker-compose.yml     # Infrastructure config (Postgres, Redis)
```

---

## ⚙️ Environment Variables

### Backend (`server/.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://admin:password123@localhost:5433/daps_db` |
| `JWT_SECRET` | Secret for signing tokens | `super-secret-key-for-dev` |
| `PORT` | Backend server port | `4000` |
| `REDIS_HOST` | Redis server host | `localhost` |
| `REDIS_PORT` | Redis server port | `6380` |
| `AI_SERVICE_URL` | URL of the Python microservice | `http://localhost:8000` |

### Frontend (`client/.env.local`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base URL for backend APIs | `http://localhost:4000/api` |

---

## 🛠 How It Works

### 1. The Protection Pipeline
When a user uploads a file:
- **Express** saves the file to the `uploads/` folder and creates a database entry.
- A job is pushed to **BullMQ**.
- The **Worker** picks up the job and sends the file to the **AI Service**.
- The AI Service generates a **Perceptual Hash** (unique digital DNA).
- The hash is saved as a **Fingerprint**.

### 2. Piracy Detection
- During hashing, the system compares the new fingerprint against existing ones in the database.
- If a high similarity (Hamming distance match) is found, a **Security Alert** is created automatically.
- Users can simulate this by clicking the **"Simulate Leak"** button on an asset.

### 3. Dynamic Watermarking
- When an asset is requested via the `/view` endpoint, the backend pipes the file through the AI Service.
- The service overlays a semi-transparent watermark containing the **User's Identity**.
- This ensures that if the content is screenshotted or recorded, the leak can be traced back to the specific account.

### 4. Legal Enforcement (DMCA)
- For every alert, the system provides a one-click **DMCA Notice** generator.
- It produces a formal PDF using `pdfkit`, citing the asset ID, user ownership, and infringing URL.

---

## 🛡 Security & Design
- **Auth**: JWT tokens stored in `localStorage` with middleware protection on both Backend and AI layers.
- **Design**: Premium dark-mode aesthetic with glassmorphism blurs and micro-animations for a high-end enterprise feel.
