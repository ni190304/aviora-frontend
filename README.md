# Aviora – Frontend for the Enterprise Airline Reservation Microservices Platform

Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn-style components (Radix) · React Hook Form + Zod · Axios · TanStack Query · Zustand · Sonner · Recharts · Lucide.

One app, three experiences, all talking to your **existing** Spring Boot backend **through the API Gateway (port 5000)** – the backend was not modified.

| Portal | Role | Entry |
|---|---|---|
| Customer site | `ROLE_USER` | `/` – search, book, pay, `/bookings`, `/profile` |
| Airline portal | `ROLE_AIRLINE_OWNER` | `/airline/dashboard` |
| Admin portal | `ROLE_SYSTEM_ADMIN` | `/admin/dashboard` |

> **Read first:** [`docs/BACKEND_GAPS.md`](docs/BACKEND_GAPS.md). Verifying your source turned up defects (e.g. seats never become *booked*, meals never charged, aircraft/flight edits not saved, no CORS, gateway needs a JWT for *every* API call). The frontend works around what it safely can and never fakes a result, but a few flows need small backend fixes to be fully correct.

## Quick start

```bash
# 1. start the backend as you normally do (config-server, registry, services, gateway on :5000)
# 2. frontend
npm install
cp .env.example .env.local        # already provided as .env.local
npm run dev                       # http://localhost:5173
```

**Why port 5173?** Your payment-service sends Razorpay's post-payment redirect to `http://localhost:5173/booking-success/{id}`. The dev/start scripts are pinned to 5173 so the user returns to the same origin that holds their session. (Or change `razorpay.callback.base-url` in the config-server and use any port.)

### Environment (`.env.local`)

| Variable | Default | Meaning |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:5000` | API Gateway URL |
| `NEXT_PUBLIC_USE_PROXY` | `true` | `true`: browser calls `/gateway/*` on this app and Next forwards to the gateway (**no CORS needed**). `false`: browser calls the gateway directly (needs CORS on the gateway – snippet in the gaps doc) |
| `NEXT_PUBLIC_APP_NAME` | `Aviora` | Brand name |
| `NEXT_PUBLIC_FARE_PER_PASSENGER` | `false` | Backend currently charges **one** fare per booking. Flip to `true` after fixing gap A4 so the summary matches |
| `NEXT_PUBLIC_AIRLINE_INITIAL_STATUS` | `INACTIVE` | Status for newly created airlines (`INACTIVE` = awaits admin approval) |

Production: `npm run build && npm start`.

### Accounts
* **Traveller / Airline operator:** register at `/register` (choose the account type).
* **System admin:** cannot self-register. Use the admin seeded by `user-service` → `DataInitializationComponent` (see that file for the credentials – and change them).

## Typical first-time flow
1. Admin: **Cities** → **Airports** (note: backend limits city names to 10 chars).
2. Operator registers → **Airline profile** → admin **approves** it.
3. Operator: **Aircraft** (all four cabin seat counts ≥ 1) → **Cabins & seats** (cabin class + seat map) → **Flights** → **Fares & policies** (a fare per flight+cabin is required for a flight to appear in search) → **Schedules** (auto-creates flight instances) → optional **Meals / Ancillaries**.
4. Traveller: search → pick fare → passengers → seats → add-ons → pay on Razorpay → confirmation.

## Architecture
```
src/
  app/
    (public)/   landing, /flights (results)         (auth)/  login, register
    (customer)/ /booking/new, /booking-success/[id], /bookings, /profile
    (airline)/airline/*   (admin)/admin/*
  components/  ui/ (primitives) · common/ · forms/ · tables/ · layout/ · flights/ · booking/ · seats/
  lib/
    api/          axios.ts (instance, JWT interceptor, 401 handling) · errors.ts · *.api.ts (one per backend domain)
    hooks/        React Query hooks + mutations (no API calls inside components)
    validations/  Zod schemas derived from backend request DTOs
    auth/ utils/
  store/  auth-store (persisted JWT+user) · booking-store (wizard draft, sessionStorage)
  types/  DTO + enum types mirroring common-lib      config/  env + site
docs/  API_INTEGRATION.md · BACKEND_GAPS.md · TESTING.md
```

Key behaviours
* **Auth:** JWT in `localStorage`, `Authorization: Bearer` added by an interceptor, auto-logout at the token's `exp` (no refresh endpoint exists), 401 → sign-in with return path, role-based routing. The frontend never sends `X-User-*` headers.
* **Payments:** `POST /api/booking` creates the booking *and* the Razorpay link → redirect → `/booking-success/{id}` calls `POST /api/payments/verify` → polls until confirmed. Success is only shown after backend verification; failures/pending are shown honestly; double-submit is guarded.
* **Defensive handling of backend quirks:** empty-body 200s, sparse booking responses (enriched client-side), "update didn't persist" detection for aircraft/flights, friendly messages for the bare-500 errors.
* **Errors:** status-based friendly messages; server text is shown only if short and free of stack-trace/class names.

## What is intentionally not built (backend has no endpoint)
Edit profile · round-trip search · public (logged-out) search & destinations · featured offers · fare editing · individual seat editing · refunds · token refresh. See `docs/BACKEND_GAPS.md` §C.
