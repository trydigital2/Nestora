<div align="center">

# Nestora

### Find Your Place. Build Your Future.

A modern real estate marketplace mobile app for discovering, listing, and managing properties.

[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-20232A?logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5%2F6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Expo Router](https://img.shields.io/badge/Expo%20Router-File--based-000020?logo=expo&logoColor=white)](https://docs.expo.dev/router/introduction/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F4C542.svg)](./LICENSE)

[Overview](#-overview) • [Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Supabase](#-supabase-configuration) • [Roadmap](#-roadmap)

</div>

---

## 📌 Overview

**Nestora** is a premium real estate marketplace mobile application built with **React Native + Expo**. It brings buyers/renters, property agents, and administrators into one role-based experience for browsing listings, managing inquiries, and handling property visits.

The current repository includes a **working Phase 1 demo build** with local sample data and role-based navigation. Supabase client configuration and initial PostgreSQL/RLS SQL migrations are included to support the next backend integration phase.

> **Current mode:** Demo/local data (no live backend required). Real Supabase Auth/DB/Storage wiring is planned.

## ✨ Features

### Buyer / Renter
- [x] Browse featured, recommended, and recently added properties (Buy/Rent/All).
- [x] Search properties by location, property name, or keyword.
- [x] Filter listings by city, listing type, property type, bedrooms, max budget, and sort order.
- [x] View property details: image gallery, price, location with Open in Maps link, specs, amenities, highlights, agent info.
- [x] Save and remove favorite properties.
- [x] Contact an agent (reuses or creates a local demo inquiry thread).
- [x] Schedule a property visit with date, time slot, and note, and view upcoming/past visits.
- [x] Edit profile details and sign out.
- [x] Message agents from property inquiries and revisit conversations.
- [x] Notification center with unread tracking.
- [x] Settings for notification preferences and demo data reset.
- [ ] AI-powered property recommendations (planned).

### Agent / Owner
- [x] Agent dashboard with listing/inquiry/visit stats.
- [x] Create and edit property listings with a validated form and library cover photo picker.
- [x] View, filter by status, and delete own listings.
- [x] View, filter, and reply to customer inquiries in a threaded conversation, with close/reopen controls.
- [x] Filter, accept, decline, and complete visit requests with buyer notes and notifications.
- [x] Edit agent profile details with demo role switching.
- [ ] Property image upload to Supabase Storage (planned).
- [ ] Listing performance analytics (planned).

### Admin
- [x] Admin dashboard overview (total/pending/approved/rejected listings).
- [x] Filter moderation queue by status and approve or reject property listings with agent notifications.
- [ ] User and agent management (planned).
- [ ] Reported property moderation (planned).
- [ ] Platform analytics/monitoring (planned).

### AI Features (Planned)
- [ ] Natural-language property search.
- [ ] Smart property recommendations.
- [ ] AI property description generator.
- [ ] AI property assistant.

### Platform / Foundation
- [x] Expo Router file-based navigation with role-based route groups.
- [x] Onboarding, welcome, login, register, and forgot-password screens.
- [x] Form validation with React Hook Form + Zod.
- [x] Reusable UI components and Nestora design tokens.
- [x] Supabase client scaffold + `.env.example`.
- [x] Initial SQL migration with tables, constraints, indexes, and RLS policies.
- [x] In-app notification center and threaded messaging (local demo).
- [ ] Real Supabase Auth/session persistence (planned).
- [ ] Real DB/Storage CRUD integration (planned).
- [ ] Push notifications (planned).

## 🧰 Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Framework | React Native, Expo (SDK 58) | Cross-platform mobile app development |
| Language | TypeScript | Type-safe application code |
| Navigation | Expo Router | File-based routing and layouts |
| UI | React Native StyleSheet, Expo Image, Lucide icons | Premium UI, optimized images, iconography |
| State | Zustand | Lightweight global app/demo state |
| Server State | TanStack Query | Query client foundation for API integration |
| Forms | React Hook Form + Zod | Form handling and schema validation |
| Backend (scaffold) | Supabase JS | Auth/DB/Storage client integration |
| Database (schema) | PostgreSQL / Supabase SQL | Tables, relations, indexes, RLS policies |
| Maps/Location | React Native Maps, Expo Location | Map/location capabilities (integration in progress) |
| Media | Expo Image Picker | Image selection for future listing uploads |
| Notifications | Expo Notifications | Notification capability (integration planned) |

## 🏗 Project Architecture

```text
Nestora/
├── app.json
├── package.json
├── tsconfig.json
├── .env.example
├── assets/
├── src/
│   ├── app/                    # Expo Router routes
│   │   ├── _layout.tsx         # Root providers/layout
│   │   ├── index.tsx           # Role-based entry redirect
│   │   ├── (auth)/             # Onboarding & auth screens
│   │   ├── (buyer)/            # Buyer tabs + notifications/messages/settings
│   │   ├── (agent)/            # Agent dashboard tabs + listing editor
│   │   ├── (admin)/            # Admin dashboard
│   │   ├── conversation/[id].tsx # Shared inquiry conversation
│   │   └── property/[id].tsx   # Property details screen
│   ├── components/
│   │   ├── common/             # Shared UI blocks
│   │   ├── property/           # Property card/list UI
│   │   └── ui/                 # Reusable primitives (Button/Input/Card/Screen)
│   ├── constants/              # Theme tokens, mock data
│   ├── features/               # Feature modules (auth + listing schemas/forms)
│   ├── hooks/                  # Reusable hooks
│   ├── services/
│   │   └── supabase/           # Supabase client
│   ├── store/                  # Zustand app store
│   ├── types/                  # TypeScript domain types
│   └── utils/                  # Formatting helpers
└── supabase/
    ├── migrations/
    │   └── 001_init.sql        # Initial schema + RLS
    └── seed.sql                # Sample seed SQL
```

## 🚀 Getting Started

### Prerequisites
- Node.js (LTS recommended)
- npm
- Expo Go or an Expo development build / simulator

### Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:trydigital2/Nestora.git
   cd Nestora
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional for demo mode)**
   ```bash
   cp .env.example .env
   ```
   Fill in your Supabase values if you want to start backend integration.

4. **Start the Expo development server**
   ```bash
   npx expo start
   ```

   Then open the app using:
   - `i` for iOS simulator
   - `a` for Android emulator
   - `w` for web
   - Expo Go / development build on device

### Demo Login Credentials

The app runs in local demo mode without Supabase credentials.

| Role | Email | Password |
|---|---|---|
| Buyer | `alex@example.com` | any 6+ characters |
| Agent | `sophia@nestora.com` | any 6+ characters |
| Admin | `admin@nestora.com` | any 6+ characters |

You can also use the **Buyer / Agent / Admin** quick-demo buttons on the welcome screen.

### Available Scripts

```bash
npm run start         # Start Expo dev server
npm run android       # Start on Android
npm run ios           # Start on iOS
npm run web           # Start on web
npm run lint          # Run Expo lint
npm run typecheck     # TypeScript check
```

## 🔐 Environment Variables

Create a `.env` file from `.env.example`:

```env
# Nestora - Supabase configuration
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

# Optional: server-side only (never expose in the mobile app)
# SUPABASE_SERVICE_ROLE_KEY=
# OPENAI_API_KEY=
```

**Security notes:**
- Never commit real API keys or credentials.
- Only `EXPO_PUBLIC_*` values are intended for the Expo client.
- Secret AI/provider keys must remain on a secure backend (server/edge function), not in the mobile app.

## 🗄 Supabase Configuration

The project includes a Supabase client scaffold and SQL migration files. To connect a real backend:

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Copy project credentials** into `.env`:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
3. **Apply the database migration**:
   - Open Supabase SQL Editor and run `supabase/migrations/001_init.sql`.
4. **(Optional) Run seed data**:
   - Review and adapt `supabase/seed.sql` (replace placeholder IDs with real profile/auth IDs) before running.
5. **Configure Authentication**:
   - Enable Email auth in Supabase Auth settings.
   - Configure redirect URLs for the `nestora` scheme as needed.
6. **Configure Storage** (for upcoming image uploads):
   - Create a property-images bucket.
   - Add storage policies so agents can manage their own uploads and public users can read approved listing images.
7. **Verify RLS**:
   - The migration enables Row Level Security and includes starter policies for profiles, properties, favorites, inquiries, appointments, notifications, and reports.

> The mobile app currently uses local demo state; Supabase wiring for auth/data/storage is the next implementation step.

## 🎬 Application Preview

A demo video/GIF can be added here:

```md
![Nestora Demo](./screenshots/nestora-demo.gif)
```

## 🛣 Roadmap

- [ ] Buyer authentication (real Supabase Auth)
- [ ] Property discovery (live Supabase data)
- [ ] Advanced search and filters (server-backed)
- [ ] Favorites (persisted per user)
- [ ] Agent dashboard (live metrics)
- [x] Listing management form (local demo)
- [x] In-app messaging and notifications (local demo)
- [ ] Property management (live CRUD + image upload)
- [ ] Appointment scheduling (backend workflow)
- [ ] Admin dashboard (full moderation)
- [ ] AI property assistant
- [ ] Push notifications

## 🤝 Contributing

Contributions are welcome. A simple workflow:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to your branch: `git push origin feature/your-feature-name`
5. Open a Pull Request.

Please run checks before opening a PR:

```bash
npx tsc --noEmit
npm run lint
```

## 📄 License

This repository includes an [MIT License](./LICENSE) file. Review and update the copyright holder in `LICENSE` to match your project ownership before publishing.

---

<div align="center">
  Built with Expo + React Native for the Nestora real estate marketplace.
</div>
