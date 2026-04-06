# Vet-Doc Design System: "The Empathetic Clinic"

This document defines the visual and interactive standards for the Vet-Doc ecosystem. Consistency is the primary goal.

## 🎨 Color Palette
| Name | Hex | Usage |
| :--- | :--- | :--- |
| **Sage Green** | `#4A7C59` | Primary Brand Color (Healing, Trust) |
| **Deep Navy** | `#001F3F` | Primary Text & Primary Navigation |
| **Sky Blue** | `#7FB3D5` | Secondary UI, Background Accents |
| **Amber** | `#F39C12` | Warnings, Due Reminders |
| **Clinical White**| `#FDFDFD` | Backgrounds, Cards |
| **Slate Gray** | `#64748B` | Secondary Text, Borders |

## 🔠 Typography
- **Headings & Branding:** *Outfit* (Sans-serif, Geometric)
- **Body & Data:** *Inter* (Sans-serif, High Readability)

## 📐 Layout & Spacing
- **Border Radius:** `16px` for Cards, `8px` for Buttons.
- **Grid:** Standard 12-column grid for desktop; Single-column dossier for mobile.
- **Glassmorphism:** `backdrop-blur-md bg-white/70` for overlays and top-bars.

## 🧩 Core Components

### 1. The "Dossier Card"
- A white card with a subtle `shadow-sm` and `1px` border in `Slate-100`.
- Features a large pet/vet photo avatar on the left or top.
- High-contrast typography for main entity names.

### 2. The "Health Timeline"
- A vertical line representing the pet's life journey.
- Icons are color-coded:
    - Green Chip: Completed
    - Amber Chip: Upcoming/Due soon
    - Blue Chip: Scheduled

### 3. The "Action Drawer" (Vet App)
- A slide-out panel for quick data entry (Prescriptions, Billing).
- Minimalist forms with large clickable areas.

## 🚦 Interaction Rules
- **Micro-animations:** Always use `framer-motion` for transitions. Transitions should be `0.2s` with `ease-out`.
- **Loading States:** Shimmer/Skeleton loaders that match the Dossier Card layout.
- **Success Feedback:** Subtle "Toast" notifications in the bottom-right corner.
