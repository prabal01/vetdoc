# Vet-Doc: The "Practo" for Veterinarians

## Vision
A unified ecosystem for pet healthcare, streamlining the experience for Vets, Pet Parents, and Platform Administrators.

## Core Apps
1. **User App:** For pet owners to find vets, book appointments, and manage pet health records.
2. **Vet/Hospital App:** A management system for clinics to handle appointments, electronic health records (EHR), billing, and reminders.
3. **Super Admin App:** A centralized dashboard for the platform owner to manage hospitals, verify clinics, and monitor platform health.

## MVP Features

### 🐾 User App (The Pet Parent Portal)
*   **Discovery & Search:** Find clinics nearby using geolocation and specialty filters.
*   **Instant Booking:** View real-time availability and book slots for multiple pets.
*   **Digital Pet Passport:** Centralized vault for prescriptions, lab reports, and vaccination history.
*   **Vaccination Reminders:** Automated push notifications and SMS for upcoming shots.
*   **Profile Management:** Manage multiple pets and owner information from a single account.

### 🩺 Vet/Hospital App (Clinic OS)
*   **Smart Dashboard:** Daily calendar view with appointment status tracking (Checked-in, Completed, etc.).
*   **Digital EHR:** Template-driven prescription builder and comprehensive pet medical history timeline.
*   **Patient & Owner CRM:** Searchable database of pet parents and their animals.
*   **Automated Engagement:** Automated vaccination and follow-up reminders via WhatsApp/SMS.
*   **Billing & Invoices:** Digital invoice generation with integrated payment status tracking.
*   **Staff Management:** Basic role-based access for vets and clinic staff.

### 🛡️ Super Admin (Platform Control)
*   **Hospital Onboarding:** Workflow for KYC and clinic verification.
*   **Global Directory:** Management of all registered clinics, vets, and pet parents.
*   **Business Intelligence:** Analytics dashboard for total bookings, revenue, and user growth.
*   **System Config:** Manage global service categories, vaccine types, and platform-wide settings.

## Design Philosophy: "The Empathetic Clinic"
1. **Trust & Warmth:** Soft UI components, rounded corners, and calming colors for Pet Parents.
2. **Clinical Efficiency:** High-density dashboards and "Minimum Clicks" workflow for Veterinarians.
3. **Unified Identity:** A "Pet Passport" that carries a unified life history across all clinics.
4. **Contextual Branding:** A multi-tenant system that reflects the active clinic's identity while maintaining a premium platform standard.

## Technical Standards
- **Monorepo Architecture:** Sharing components, types, and logic across all 3 apps using TurboRepo.
- **Frontend Stack:** **React 19 (Vite)** for building ultra-fast SPAs with **Tailwind CSS v4**.
- **Backend Stack:** **Node.js (Express)** serving a REST API.
- **Database:** **SQLite** implemented for synchronous, reliable local validation without external cloud dependencies during the MVP phase.
- **Unified User Identity:** Strict RBAC limits views and permissions (e.g. Receptionist vs Veterinarian) based on Auth state.
- **Modern UI:** Premium mobile-first designs with smooth transitions and micro-animations.
- **TypeScript:** Enforced for type safety and consistent developer experience.

## Current Status
- `[x]` Initial Vision & Feature RFP
- `[x]` Project Initialization (Monorepo setup)
- `[x]` Branding & Design System
- `[x]` MVP Core Development (User App, Vet App, SQLite API)
- `[x]` Clinic UI & RBAC Workflows Integrated
