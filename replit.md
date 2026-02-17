# Overview

Free Invoice Maker is a full-stack web application that lets users create, preview, and send professional invoices. It features a real-time invoice editor with live preview, user authentication, PDF-style invoice generation, voice recording (mock AI-powered), and a guided onboarding tour. The app is designed as a PWA (Progressive Web App) with service worker support for offline capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router) — single-page app with `/` as the main route
- **State Management**: Zustand for both invoice form state (`client/src/lib/store.ts`) and auth state (`client/src/lib/auth.ts`)
- **Data Fetching**: TanStack React Query for server state, with a custom `apiRequest` helper (`client/src/lib/queryClient.ts`)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives, styled with Tailwind CSS v4 (using `@tailwindcss/vite` plugin)
- **Animations**: Framer Motion for invoice editor transitions and UI polish
- **Fonts**: Inter (body) and Outfit (headings) loaded from Google Fonts
- **PWA**: Service worker (`client/public/sw.js`) and web manifest for installability

## Backend
- **Runtime**: Node.js with Express, written in TypeScript (executed via `tsx` in dev)
- **API Pattern**: RESTful JSON API under `/api/` prefix
- **Authentication**: Passport.js with Local Strategy (email/password), session-based auth stored in PostgreSQL via `connect-pg-simple`
- **Password Hashing**: Node.js `crypto.scrypt` with random salt
- **Session**: Express-session with 30-day cookie expiry

## Database
- **Database**: PostgreSQL (required — `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **Schema Location**: `shared/schema.ts` — shared between client and server
- **Tables**:
  - `users`: id (UUID), email (unique), password (hashed), createdAt
  - `invoices`: id (UUID), userId (FK to users), invoiceNumber, date, dueDate, from/to contact fields, items (JSONB array), notes, currency, taxRate, logoUrl, status, createdAt
- **Migrations**: Managed via `drizzle-kit push` (schema push approach, not migration files)

## Project Structure
```
client/           — Frontend React application
  src/
    components/   — UI and feature components
      ui/         — shadcn/ui primitives
      invoice/    — Invoice editor, preview, voice recorder, logo uploader
      onboarding/ — Welcome and signup modals
    pages/        — Route pages (home, not-found)
    lib/          — Utilities, stores, auth helpers, query client
    hooks/        — Custom React hooks
  public/         — Static assets, PWA manifest, service worker
server/           — Backend Express application
  index.ts        — Entry point, middleware setup
  routes.ts       — API route definitions
  auth.ts         — Passport/session authentication setup
  storage.ts      — Database access layer (IStorage interface + DatabaseStorage)
  db.ts           — Drizzle + pg pool initialization
  vite.ts         — Vite dev server middleware integration
  static.ts       — Production static file serving
shared/           — Shared code between client and server
  schema.ts       — Drizzle schema definitions and Zod validators
```

## Build System
- **Development**: Vite dev server proxied through Express (HMR via WebSocket at `/vite-hmr`)
- **Production Build**: Custom build script (`script/build.ts`) that runs Vite for client and esbuild for server, outputting to `dist/`. Server dependencies are selectively bundled to reduce cold start times.
- **Output**: `dist/public/` (client assets) and `dist/index.cjs` (server bundle)

## Key Design Decisions
- **Shared schema**: Drizzle schema in `shared/` enables type-safe data contracts between frontend and backend
- **Storage interface**: `IStorage` interface in `server/storage.ts` abstracts database operations, making it possible to swap implementations
- **Zustand over Context**: Chosen for simplicity and performance — no provider nesting needed
- **Session-based auth over JWT**: Simpler for a traditional web app; sessions stored in PostgreSQL for persistence across server restarts

# External Dependencies

- **PostgreSQL**: Required database. Connection via `DATABASE_URL` environment variable. Used for both application data and session storage.
- **Google Fonts**: Inter and Outfit fonts loaded via CDN (`fonts.googleapis.com`)
- **Replit Plugins**: Optional dev-only Vite plugins (`@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`, `@replit/vite-plugin-runtime-error-modal`) for Replit environment integration
- **No external email service configured**: Email sending functionality appears to be planned but implementation details are not complete in the visible codebase
- **No external AI service configured**: Voice recorder component uses mock/simulated AI processing