# Vet-Doc 🐾: Clinic OS & Pet Passport MVP

Welcome to the **Vet-Doc** monorepo! This is the primary README for the MVP platform. It outlines the architecture, the technology stack, the database structure, and the operational runbook.

## 🚀 The Vision
Vet-Doc is a unified platform for pet healthcare. It features:
1. **User App (The Pet Parent Portal):** A mobile-first UI functioning as a "Digital Pet Passport" to review appointments and medical history.
2. **Vet App (Clinic OS):** A high-density dashboard for clinical staff to manage queues, check-in patients, and write medical charting.
3. **API Server:** An Express engine feeding real-time context to both portals.

---

## 🛠 Tech Stack Overview

- **Architecture:** Monorepo managed by **TurboRepo** 
- **Frontend Core:** **React 19** + **Vite**, written in strict **TypeScript**.
- **Styling:** **Tailwind CSS v4** seamlessly integrated.
- **Icons:** `lucide-react`.
- **Routing:** `react-router-dom` (V6).
- **Backend API:** **Node.js** + **Express** using ES Modules (`"type": "module"`).
- **Database:** **SQLite** (`sqlite3` + `sqlite` promise wrapper) used entirely for fast, synchronous MVP validation without external cloud database dependencies.

---

## 🗂 Directory Structure

```text
vet-doc/
├── apps/
│   ├── api-server/         # Express + SQLite Backend
│   │   ├── src/
│   │   │   ├── db.ts       # Database Schema & Seed Data
│   │   │   └── server.ts   # REST API Endpoints & Auth logic
│   │   └── vet-doc.db      # SQLite living database
│   │
│   ├── user-client/        # Pet Parent React SPA 
│   │   └── src/
│   │       ├── api.ts      # Fetchers abstracting API layer
│   │       ├── App.tsx     # Router & Layout Shell
│   │       └── pages/      # Route-level components
│   │
│   └── vet-client/         # Clinic OS React SPA
│       └── src/
│           ├── api.ts      # Fetchers & Sync abstractions
│           └── App.tsx     # Monolithic Dashboard with RBAC logic
│
├── DESIGN_SYSTEM.md        # The visual identity standard and CSS variables
└── GEMINI.md               # High-level product vision tracker
```

---

## 🔐 Role-Based Access Control (RBAC) Workflow

The Vet App (`apps/vet-client`) utilizes strict client-and-server RBAC configurations utilizing the `staff` table.

- **Receptionist (Front Desk):** `mike@vetdoc.com`
  - **Permissions:** Manage the Live Queue, Check-in patients, clear No-Shows, finalize Billing (Completed).
  - **Restrictions:** Hard-locked out of opening Electronic Health Record (EHR) charts.
- **Veterinarian (Cabin):** `sarah@vetdoc.com`
  - **Permissions:** Queue auto-filters to focus *only* on "Checked-in" and "In-consultation" patients. Full write-access to Medical History.

**Auto-Sync Mechanism:** The Vet App fetches the queue payload every 5 seconds so that the Front Desk Check-ins slide onto the Vet's iPad inside the cabin without manual refreshing.

---

## 电脑 How to Run Locally

You must spin up the three micro-applications concurrently to test the full data loop:

### 1. Boot the API Server
Provides the `localhost:3001/api` endpoints and handles the SQLite DB.
```bash
cd apps/api-server
npm install
npm run dev # (Runs `tsx watch src/server.ts`)
```

### 2. Boot the Pet Parent Portal
```bash
cd apps/user-client
npm install
npm run dev # (Spins up Vite on port 5173/5174)
```

### 3. Boot the Clinic OS
```bash
cd apps/vet-client
npm install
npm run dev # (Spins up Vite on port 5174/5175)
```

> **Testing Tip:** Open two browser windows for the Vet App. Log into one as `mike@vetdoc.com` (Receptionist) and the other as `sarah@vetdoc.com` (Vet) to test the live-syncing workflow!
