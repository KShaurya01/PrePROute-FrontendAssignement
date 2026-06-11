# PrepRoute - Test Management Application

A full-stack test management application built for the PrepRoute assignment. Allows admins to create tests, add MCQ questions, and publish them.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** for build tooling
- **Tailwind CSS v4** for styling
- **React Router v7** for routing
- **Zustand** for state management
- **Axios** for API calls
- **React Hook Form** + **Zod** for form validation

## Getting Started

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Environment variables

Copy `.env.example` to `.env` and adjust as needed:

| Variable | Description |
| --- | --- |
| `VITE_API_PROXY_TARGET` | Backend origin used by the Vite dev proxy (and Netlify API proxy in `netlify.toml`) |
| `VITE_DEMO_USER_ID` | Demo login user shown in the Application Guide |
| `VITE_DEMO_PASSWORD` | Demo login password shown in the Application Guide |

The app always calls `/api` in the browser. Vite proxies it locally; Netlify proxies it in production to avoid CORS.

## Application Flow

1. **Login** — JWT authentication with localStorage persistence
2. **Dashboard** — View all tests with search, edit, view, delete actions
3. **Create/Edit Test** — Form with subject, topics, sub-topics, marking scheme, difficulty
4. **Add Questions** — MCQ question builder with bulk save via API
5. **Preview & Publish** — Review test and publish to live status

## Project Structure

```
src/
├── api/           # Axios client and API service functions
├── components/    # Reusable UI and layout components
├── pages/         # Route-level page components
├── store/         # Zustand stores (auth, test flow)
├── types/         # TypeScript interfaces
└── utils/         # Helper functions
```

## Technical Decisions

### Stack

React 19 + TypeScript + Vite was chosen for fast development, type safety, and a modern SPA setup. Tailwind CSS v4 keeps styling close to the Figma design without a heavy component library. React Router v7 handles multi-page flows (login → dashboard → create → questions → preview).

### API & environment

Axios is used with a single `apiClient` and interceptors for JWT attachment and 401 handling. All requests go to `/api` on the same origin; Vite proxies to the backend in dev and Netlify proxies in production to avoid CORS. Config is centralized in `src/config/env.ts`.

### State management

Zustand is used for auth and test-flow state instead of Redux — less boilerplate for a focused admin app. JWT and user data are persisted in `localStorage` and rehydrated on load so sessions survive refresh.

### Forms & validation

React Hook Form + Zod validate create-test and login forms with clear error messages and minimal re-renders.

### Layout & design

Two sidebar modes match Figma: full sidebar (dashboard, tracking, guide) and collapsed sidebar (questions/preview) with an icon rail and question panel. Icons are local SVGs in `public/icons/` because Figma CDN assets had inconsistent stroke colors (e.g. white on white).

### Routing & auth

`ProtectedRoute` guards authenticated routes; unauthenticated users are redirected to `/login`. Logout lives in the profile dropdown in the top nav.

### Project structure

`api/`, `components/`, `pages/`, `store/`, `types/`, and `utils/` separate concerns and keep pages thin. Shared UI (Button, Input, Badge, etc.) is reused across screens.

### Trade-offs

- **localStorage for auth** — simple for this scope; not ideal for high-security apps (httpOnly cookies would be better).
- **No global data-fetching library** — Axios + page-level fetching is enough for this size; React Query could be added later for caching.
- **Staging API only** — no local backend; env vars make switching environments straightforward.

## Scripts

| Command         | Description          |
| --------------- | -------------------- |
| `npm run dev`   | Start dev server     |
| `npm run build` | Production build     |
| `npm run preview` | Preview production build |
