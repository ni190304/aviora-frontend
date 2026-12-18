# Testing report

## What was verified, and against what
* `tsc --noEmit` – clean. `next build` (Next 16.4.6, Turbopack) – all 25 routes compile.
* **35 browser end-to-end checks (Playwright/Chromium, desktop 1366×850 + mobile 390×844) – 35/35 pass**, run against the production build.

> ⚠️ **Important caveat.** I could **not** run your real backend in my environment (it needs MySQL, Kafka, Redis, Eureka and the config-server). The end-to-end run used a **throw-away stub gateway I wrote from your controllers/services** (JWT-gated `/api/**`, bare-500 login failures, sparse booking payloads, aircraft/flight update no-ops, `0.0` meal pricing, Razorpay-style redirect to `//booking-success/{id}`, etc.). It is **not** part of this project. It proves the frontend behaves correctly for the contract as I read it; it does **not** prove your real services behave that way. **Please run the checklist below against your real stack.**

## Covered by the automated run
| Area | Checks |
|---|---|
| Auth | anonymous gate on landing; protected-route redirect with `?redirect`; bad login → friendly message; register → auto-login yields a token **with** roles; role-based redirects (traveller→/admin, admin→/airline) |
| Customer | landing loads airports/destinations; search BOM→DEL; sort + filter state in URL; fare comparison; passenger form (prefill + validation); seat map from seat instances; add-ons; backend-priced review (₹9,000) with meal-price warning; pay → redirect → verify → **Booking confirmed** + ticket; My bookings enriched; cancel; profile |
| Airline | dashboard; aircraft edit detects the no-op; all-cabins ≥ 1 validation; flight edit detects unsaved update; flight status PATCH (bare string); instance cabins seat grid; fares list; cabin card + seat-map preview; bookings list; no-airline onboarding gate |
| Admin | dashboard; approve airline; city-name 10-char cap; airports & users tables |
| Responsive | no horizontal overflow on landing, results, wizard at 390px |

A real bug was found and fixed by this run (auth-store hydration flag never set → all route guards stuck).

## NOT tested – please verify on your real backend
1. Registration/login against real `user-service` (and that the duplicate-email / wrong-password cases return 500 as read).
2. Real Razorpay payment (test mode): link creation, redirect to `http://localhost:5173//booking-success/{id}`, `verify`, Kafka-driven CONFIRMED + ticket generation, failed/abandoned payments, "Complete payment" retry.
3. Flight search against real data (and the effect of gap A5 when an instance lacks a fare).
4. Seat map for a real flight instance (seat instances are created asynchronously via Kafka); behaviour after fixing gap A1.
5. All create/update/delete forms in the airline & admin portals against real validation rules (sizes, uniqueness, FK constraints).
6. Gateway admin routes, and 403/409/422 handling (the backend currently returns mostly 500s).
7. Cross-browser (only Chromium), screen-reader/accessibility audit, load/performance.

## Manual checklist
- [ ] Register traveller, operator; log in/out; token survives refresh; expires after 24 h → sign-in page.
- [ ] Admin: create city (≤10 chars) + airport; approve operator's airline.
- [ ] Operator: aircraft → cabin class + seat map → flight → fare → schedule (instances appear) → open **Flight instances → seats**.
- [ ] Traveller: search → book with seat + baggage → pay (Razorpay test) → confirmation → ticket → My bookings → cancel.
- [ ] After fixing A1/A2/A4: the seat becomes unavailable for the next booker; meals/ multi-passenger totals match the amount charged.
