# Backend gaps, defects & required changes

Found while analysing the backend in Phase 1. **The backend was not modified.**
Each item lists evidence (file) and the *smallest* fix. Severity: 🔴 breaks a core flow · 🟠 wrong/incomplete behaviour · 🟡 minor · 🔒 security.

The frontend works around what it safely can (noted as "Frontend:"), and never fakes a result.

---

## A. Things that need a backend change to work end-to-end

### 🔴 A1. Seats are never marked BOOKED → double booking possible
* `payment-service` publishes topic **`payment-completed`**; `seat-service/event/PaymentEventListener` listens on **`payment.completed`** (dot).
* That listener also calls `BookingClient` → `GET /api/bookings/{id}`, but the controller is **`/api/booking/{id}`** (singular).
* Nothing anywhere decrements `FlightInstance.availableSeats` or increments `FlightInstanceCabin.bookedSeats`.
* **Fix:** change listener topic to `payment-completed`, Feign path to `/api/booking/{id}`; and make `BookingResponse.seatInstances` populated (A3) or send seat ids in the event.
* **Frontend:** the seat map honours `status` (only `AVAILABLE` is selectable), so it starts working the moment this is fixed.

### 🔴 A2. Meals are never charged
`FlightMealServiceImpl.calculateMealPrice` computes `price` but `return 0.0;`. **Fix:** `return price;`.
**Frontend:** the summary asks the backend and shows a notice when listed meal prices ≠ backend total.

### 🔴 A3. Booking responses are almost empty
`BookingServiceImpl.convertToBookingResponse` passes **empty `new FlightResponse()`, `new FlightInstanceResponse()`, `new FareResponse()`, `new PaymentDTO()`** and empty lists to `BookingMapper`.
So `GET /api/booking/{id}`, `/user/history`, `/airline` have no flight number, times, airports, payment status, total amount, seats, meals or ancillaries.
Also `BookingMapper` puts the **flight-instance id into `flightId`**, never sets `fareId`, `paymentLink`, `payment`.
**Fix:** load the flight instance / fare / payment via the existing Feign clients (`flightClient.getFlightInstanceById`, `pricingClient.getFareById`, `paymentClient`) and the booking's `seatInstanceIds`, `mealIds`, `ancillaryIds`.
**Frontend:** enriches client-side: flight instance by id, payments via `/api/payments/batch/bookings`. Seats / meals / fare breakdown cannot be reconstructed, so they are shown only if the backend returns them.

### 🔴 A4. Fare is not multiplied by passenger count
`BookingServiceImpl.createBooking`: `total = fareTotal + meal + seat + ancillary`, where `fareTotal = base+taxes+fees` for **one** fare unit. A 3-passenger booking pays one fare.
**Fix:** `fareTotal * request.getPassengers().size()`.
**Frontend:** mirrors the backend by default so the number shown equals what Razorpay charges. Set `NEXT_PUBLIC_FARE_PER_PASSENGER=true` once fixed.

### 🔴 A5. Search returns 500 if any instance lacks a fare for the cabin
`FareServiceImpl.getLowestFareForFlightAndCabin` ends with `.orElseThrow(null)` (NPE → 500) and `FlightSearchServiceImpl` doesn't catch the Feign error. One un-priced flight on a route fails the whole search.
**Fix:** return `null`/404 and let the search skip it (it already `continue`s on null).

### 🔴 A6. Public pages can't load data without a login
The gateway applies `jwtAuthFilter` to **every** `/api/**` route, including `GET /api/airports`, `/api/cities`, `/api/flights/search`, `/api/airlines/dropdown`. Anonymous visitors cannot see destinations or search.
**Fix (gateway):** a separate un-filtered route for those four GET paths.
**Frontend:** adapts automatically — anonymous users see a "Sign in to search flights" prompt; once the routes are opened up it just works.

### 🔴 A7. CORS is not configured
No CORS config exists in any module; the gateway rejects preflight (`OPTIONS`) with 401.
**Frontend:** uses its same-origin proxy (`NEXT_PUBLIC_USE_PROXY=true`, default) – no backend change needed for development.
**Minimal fix when you deploy** – a servlet `CorsFilter` in the gateway (the MVC gateway is servlet-based, so this runs *before* the router functions and answers preflight itself):
```java
@Configuration
public class CorsConfig {
    @Bean
    public FilterRegistrationBean<CorsFilter> corsFilter() {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(List.of("http://localhost:5173"));          // your frontend origin(s)
        c.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
        c.setAllowedHeaders(List.of("Authorization","Content-Type"));
        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/**", c);
        FilterRegistrationBean<CorsFilter> bean = new FilterRegistrationBean<>(new CorsFilter(src));
        bean.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return bean;
    }
}
```
Then set `NEXT_PUBLIC_USE_PROXY=false` in the frontend.

### 🟠 A8. Error messages are invisible to the UI
No `@ControllerAdvice`; `server.error.include-message` is unset, so clients only get `{status,error,path}`. Business failures (duplicate email, wrong password, "aircraft code exists"…) are all HTTP **500**.
**Fix (config-server `application.properties`):** `server.error.include-message=always` and `server.error.include-binding-errors=always`; better, add a `@RestControllerAdvice` mapping domain exceptions to 4xx.
**Frontend:** shows friendly, status-based text and uses `message`/`errors[]` automatically when the server starts providing them (sanitised).

### 🟠 A9. Razorpay callback URL has a double slash / port
`razorpay.callback.base-url=http://localhost:5173/` + `"/booking-success/"` → `http://localhost:5173//booking-success/{id}`.
**Fix:** drop the trailing slash. **Frontend:** runs on 5173 and normalises `//` (see `next.config.ts`).

---

## B. Functional defects (frontend handles / warns)

| # | Where | Problem | Fix | Frontend behaviour |
|---|---|---|---|---|
| B1 | `AuthServiceImpl.signup` | JWT built from a 2-arg `UsernamePasswordAuthenticationToken` → **no authorities** in the signup token | use the 3-arg constructor with the user's authority | logs in immediately after signup |
| B2 | `AircraftServiceImpl.updateAircraft` | calls `toEntity(...)` and discards it instead of `updateEntity(...)` → **PUT changes nothing** | call `AircraftMapper.updateEntity(aircraft, request, airline)` | detects "not applied" and warns instead of showing success |
| B3 | `FlightServiceImpl.updateFlight` | mutates `existing` but never `save()`s; returns an unsaved entity | `flightRepository.save(existing)` | same detection |
| B4 | `FareServiceImpl.updateFare` | `UnsupportedOperationException` | implement or remove route | no "Edit fare" – delete & recreate |
| B5 | `FareMapper` / `Fare.getTotalPrice` | `totalPrice = base+taxes+fees+currentPrice` but `currentPrice` defaults to `base+taxes+fees` → price doubles | treat `currentPrice` as surcharge only | forms always send `currentPrice: 0` |
| B6 | `Aircraft.getTotalSeats` + `@Positive` | null class seats ⇒ NPE (builder overrides default `0` with `null`) while `0` is rejected ⇒ every aircraft needs **all 4 classes ≥ 1** | allow `@PositiveOrZero`, null-safe sum | form requires all four ≥ 1 |
| B7 | `AircraftServiceImpl.create` | `seatingCapacity < totalSeats` rejects; seating capacity must be ≥ sum of class seats | – | validated client-side |
| B8 | `AirlineMapper` | `status` copied from request (null breaks NOT NULL); update lets the **owner set own status** (e.g. un-ban); update overwrites HQ city with `null` and `AirlineResponse` never returns HQ city | default to `INACTIVE`/ignore status on owner update; map `headquartersCityId` in response | create sends status; edit sends current status; HQ field warns |
| B9 | `AncillaryServiceImpl.createAncillary` | stores `airlineId = airline.getOwnerId()` but lists by `airline.getId()` → empty list when ids differ | use `airlineResponse.getId()` | – |
| B10 | `BaggagePolicy` | `airlineId` never set on create | set from fare/flight | pricing screen looks policies up **per fare** |
| B11 | `FlightScheduleServiceImpl.create` | NPE if `operatingDays` null; schedule update/delete don't touch instances | validate | `operatingDays` required |
| B12 | `FlightInstance.scheduleId` NOT NULL | manual instance create without schedule fails | make nullable | form requires schedule |
| B13 | `SeatMapServiceImpl.update` | changes rows/columns without regenerating seats | disallow or regenerate | seat-map edit only renames |
| B14 | `SeatServiceImpl.updateSeats` | unimplemented; no seat CRUD routes | – | seats are view-only |
| B15 | `PaymentServiceImpl.getPaymentsByBookingIds` | map keyed by payment id, not booking id | key by `bookingId` | re-keys client-side |
| B16 | `PaymentServiceImpl.initiatePayment` | each retry inserts another payment row; `findByBookingId` (Optional) throws on the 2nd+ retry | query latest / `findFirst…` | "Complete payment" re-initiates at most once per booking attempt |
| B17 | `cancelBooking` | no ownership check, no refund, no seat release, any status | authorise by `X-User-Id`, release seats, refund | cancel only offered on own PENDING/CONFIRMED bookings; warns no refund is automated |
| B18 | `CityRequest.name` `@Size(max=10)` | most city names exceed 10 chars | raise to 100 | form enforces 10 and says why |
| B19 | `CityController.searchCitiesByCountryCode` | path var vs `@RequestParam` mismatch | `@PathVariable` | passes both |
| B20 | Edge-case | `FlightInstanceCabinRequest` fields are validated but ignored; manual create duplicates the Kafka-created cabin | – | create guarded by a confirmation |
| B21 | Seat premiums | hard-coded 1000 (window) / 500 (aisle) in the consumer | make configurable | shown as returned |

## C. Missing endpoints (frontend does not fake them)
* **Edit profile** – no user update endpoint.
* **Round-trip search** – search is single-leg; the widget is one-way.
* **Public "featured offers" / popular routes** – no un-authenticated listing; destinations come from `GET /api/airports`.
* **Airline analytics** – only counts derivable from real list endpoints are shown.
* **Refunds / payment status polling by booking** – only the batch endpoint above.
* **Seat-level management**, **fare update**, **token refresh**.

## D. 🔒 Security observations (please action)
1. **Secrets in the repo/zip you sent:** `docker-compose/.env` contains a GitHub personal-access token; `config-server/application.properties` holds the DB password; `JwtConstant` holds the JWT signing key in source (in both gateway and user-service); Razorpay keys are in `payment-service.properties`. **Rotate the GitHub token and Razorpay/DB/JWT secrets**, and move them to env/secret storage.
2. The gateway prints every JWT to stdout (`System.out.println("token --------- " + token)`).
3. A default **SYSTEM_ADMIN** with a hard-coded email/password is created on startup (`DataInitializationComponent`).
4. **No role checks downstream.** Any authenticated user can call `approve/suspend/ban`, delete other airlines' aircraft/flights/schedules/fares, `GET /api/users` (all users), `GET /api/payments` (all payments), and cancel anyone's booking. The admin-only gateway routes for `POST /api/cities|airports` are registered **without `@Order`** while the generic location route has `@Order(2)`, so the generic (JWT-only) route is likely matched first and the role check is bypassed.
5. `POST /auth/signup` accepts `ROLE_AIRLINE_OWNER` from any caller (intended), but verify that is the desired onboarding model.

The frontend hides controls by role and routes by role, but — as you asked — **the backend remains the source of truth**, and today it does not enforce most of these.
