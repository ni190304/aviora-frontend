# Backend API Integration Map

> Produced in **Phase 1** by reading the actual backend source (gateway `RouteConfig`, every `@RestController`,
> service implementations, `common-lib` DTOs/enums, `config-server` properties). Nothing here is assumed from
> "what an airline app usually has". Items the backend does **not** provide are marked ❌ and are listed in
> [`BACKEND_GAPS.md`](./BACKEND_GAPS.md).

## 1. Gateway & authentication (verified)

| Topic | Fact (source) |
|---|---|
| Gateway | Spring Cloud Gateway **MVC**, port **5000** (`api-gateway/application.properties`) |
| Public routes | **Only `/auth/**`** (user-service). Everything under `/api/**` runs `jwtAuthFilter` → **401 without a valid token**, including cities, airports and flight search (`RouteConfig`) |
| Token header | `Authorization: Bearer <jwt>` (`JwtConstant`) |
| JWT | HS256, **24 h** expiry (`86400000` ms), claims `email`, `authorities` (comma string, e.g. `ROLE_USER`), `userId`. **No refresh endpoint.** |
| Trusted headers | Gateway injects `X-User-Id`, `X-User-Email`, `X-User-Roles`. The frontend **never sends them**. |
| Roles | `ROLE_USER`, `ROLE_AIRLINE_OWNER`, `ROLE_SYSTEM_ADMIN` (`UserRole`). Admin cannot be self-registered. |
| Gateway role enforcement | Only `GET /api/airlines` (list) and `POST /api/cities/**`, `POST /api/airports/**` declare `ROLE_SYSTEM_ADMIN` – see gaps for caveats. **No downstream service checks roles.** |
| CORS | **None configured anywhere** → see *CORS strategy* below |
| Error bodies | No `@ControllerAdvice` and `server.error.include-message` unset → Spring default JSON `{timestamp,status,error,path}`; messages are hidden. Most business errors are bare `throw new Exception(..)` → **HTTP 500**. |

### CORS strategy (no backend change required)
The browser would send a preflight `OPTIONS` without `Authorization`, which the gateway answers with 401 and no CORS headers.
The frontend therefore ships a **same-origin dev proxy** (`next.config.ts` rewrite `/gateway/*` → `NEXT_PUBLIC_API_BASE_URL/*`).
Requests still go **through the API Gateway on port 5000**; the browser just never makes a cross-origin call.
When you add CORS to the gateway (see gaps doc), set `NEXT_PUBLIC_USE_PROXY=false` to call `:5000` directly.

### Payment callback port
`razorpay.callback.base-url=http://localhost:5173/` (config-server). The dev server is therefore pinned to **port 5173**
so Razorpay's redirect lands on the same origin that holds the user's session.

## 2. Auth & users (`user-service`)

| Feature | Method & path | Request | Response | Notes |
|---|---|---|---|---|
| Register | `POST /auth/signup` | `UserDTO {email,password,fullName,phone,role}` | `AuthResponse {jwt,message,title,user}` | `role` must be `ROLE_USER` or `ROLE_AIRLINE_OWNER`. Duplicate email → **500**. Returned JWT has **empty authorities** (backend bug) → frontend logs in right after signup to obtain a proper token |
| Login | `POST /auth/login` | `{email,password}` | `AuthResponse` | Wrong password / unknown email → **500** |
| Profile | `GET /api/users/profile` | – | `UserDTO` (password not populated) | |
| User by id | `GET /api/users/{id}` | – | `UserDTO` | |
| All users | `GET /api/users` | – | `UserDTO[]` | Not admin-restricted (gap) – used read-only on the admin Users page |
| Edit profile | ❌ none | | | UI is read-only |

## 3. Locations (`location-service`)

| Feature | Method & path | Notes |
|---|---|---|
| List cities (paged) | `GET /api/cities?page&size&sortBy&sortDir` | `Page<CityResponse>` |
| Search cities | `GET /api/cities/search?keyword&page&size` | |
| City by id | `GET /api/cities/{id}` | returns HTTP 201 (harmless quirk) |
| Create / update / delete city | `POST` / `PUT /{id}` / `DELETE /{id}` `/api/cities` | `CityRequest`: **name max 10 chars**, cityCode ≤10, countryCode ≤5, countryName ≤100 |
| Cities by country | `GET /api/cities/country/{countryCode}?countryCode=` | controller binds `@RequestParam` → must pass query param too |
| List airports | `GET /api/airports` | **un-paged list** (cached) – used for all airport dropdowns |
| Airports by city | `GET /api/airports/city/{cityId}` | |
| Create / update / delete airport | `POST` / `PUT /{id}` / `DELETE /{id}` `/api/airports` | `AirportRequest {iataCode(3),name,timeZone,address,cityId,geoCode}` |

## 4. Airline core (`airline-core-service`)

| Feature | Method & path | Notes |
|---|---|---|
| My airline (owner) | `GET /api/airlines/admin` | uses `X-User-Id`; none found → **500** |
| Create airline | `POST /api/airlines` | `AirlineRequest`; **`status` must be sent** (null violates DB constraint). `headqueartersCityId` (sic) |
| Update airline | `PUT /api/airlines` | full replace of the owner's airline; no id |
| Delete airline | `DELETE /api/airlines/{id}` | owner scoped |
| Airline by id | `GET /api/airlines/{id}` | |
| List airlines (admin) | `GET /api/airlines?page&size&sort` | gateway-restricted to `ROLE_SYSTEM_ADMIN` |
| Dropdown (ACTIVE only) | `GET /api/airlines/dropdown` | |
| Approve / suspend / ban | `POST /api/airlines/{id}/approve` · `/suspend` · `/ban` | → `ACTIVE` · `INACTIVE` · `BANNED` (no `PENDING`/`SUSPENDED` enum values exist) |
| Aircraft CRUD | `GET/POST /api/aircrafts`, `GET/PUT/DELETE /api/aircrafts/{id}` | list = owner's aircraft. **All four class seat counts must be ≥1.** `PUT` is a no-op (gap) |

## 5. Flight operations (`flight-ops-service`)

| Feature | Method & path | Notes |
|---|---|---|
| **Search** | `GET /api/flights/search` | required: `departureAirportId, arrivalAirportId, departureDate(yyyy-MM-dd), passengers, cabinClass`; optional: `airlines[]` (repeat key), `minPrice`+`maxPrice` (**both** needed), `departureTimeRange`/`arrivalTimeRange` (`morning,afternoon,evening,night,any`), `maxDuration` (min), `sortBy` (`departure,arrival,duration`), `sortOrder`, `page,size`. **One-way only.** No price sort (client sorts the page). Returns `Page<FlightInstanceResponse>` with `.fare` (lowest fare) |
| Flights (owner, paged) | `GET /api/flights/airline?departureAirportId&arrivalAirportId&page&size` | |
| Flight CRUD | `POST /api/flights`, `GET/PUT/DELETE /api/flights/{id}` | `PUT` doesn't persist (gap) |
| Flight status | `PATCH /api/flights/{id}/status` | body is a **bare JSON string** e.g. `"DELAYED"` |
| Schedules | `GET /api/flight-schedules` (owner list), `POST`, `GET/PUT/DELETE /{id}` | **Create auto-generates a flight instance for each operating day** → `operatingDays` mandatory |
| Instances | `GET /api/flight-instances?departureAirportId&arrivalAirportId&flightId&onDate&page&size` (owner), `POST`, `GET/PUT/DELETE /{id}` | manual create needs `scheduleId`, both airport ids (DB not-null) |

## 6. Seats (`seat-service`)

| Feature | Method & path | Notes |
|---|---|---|
| Cabin classes | `POST /api/cabin-classes`, `GET/PUT/DELETE /{id}`, `GET /aircraft/{aircraftId}`, `GET /aircraft/{id}/name/{CABIN}` | |
| Seat maps | `POST /api/seat-maps` (**auto-generates seats** from rows × left/right), `GET/PUT/DELETE /{id}`, `GET /cabin-class/{cabinClassId}` | one map per cabin class; PUT does not regenerate seats |
| Seats | `GET /api/seats` (all seats, unfiltered – **not used**) | ❌ no create/update/delete of individual seats |
| Flight-instance cabins | `GET /api/flight-instance-cabins/flight-instance/{fiId}/cabin-class/{ccId}` | **Customer seat map source**: `seats[]` (seat instances: `id`, `seatNumber`, `status`, `price`, `seat.seatRow/columnLetter`) + `seatMap.leftSeatsPerRow/rightSeatsPerRow`. Returns empty 200 body if not generated yet |
| | `GET …/flight-instance/{fiId}` (paged), `GET/PUT/DELETE /{id}`, `POST` | normally created asynchronously from Kafka event `flight-instance-created` |
| Seat price | `POST /api/seat-instances/price/price` body `number[]` | sum of seat-instance premiums |

## 7. Pricing (`pricing-service`)

| Feature | Method & path | Notes |
|---|---|---|
| Fares for flight+cabin | `GET /api/fares/flight/{flightId}/cabin-class/{cabinClassId}` | fare families customers choose from |
| Fare by id / create / delete | `GET /{id}`, `POST`, `DELETE /{id}` | **send `currentPrice: 0`, `taxesAndFees`, `airlineFees`** (else total doubles / NPE). ❌ `PUT` throws *Unimplemented* |
| Fare rules | `POST /api/fare-rules`, `GET/PUT/DELETE /{id}`, `GET /fare/{fareId}` | one per fare |
| Baggage policy | `POST /api/baggage-policies`, `GET/PUT/DELETE /{id}`, `GET /fare/{fareId}` | one per fare; `…/airline/{id}` is useless (airlineId never stored) |

## 8. Ancillaries (`ancillary-service`)

| Feature | Method & path | Notes |
|---|---|---|
| Meals (owner) | `GET /api/meals/airline`, `POST`, `GET/PUT/DELETE /{id}`, `PATCH /{id}/availability?available=` | |
| Flight meals | `GET /api/flight-meals/flight/{flightId}`, `POST`, `DELETE /{id}`, `PATCH /{id}/availability?available=`, `POST /price/total` (ids) | booking `mealIds` = **FlightMeal ids** |
| Ancillaries (owner) | `GET /api/ancillaries`, `POST`, `GET/PUT/DELETE /{id}` | |
| Insurance coverages | `GET/POST /api/insurance-coverages`, `GET/PUT/DELETE /{id}`, `GET /ancillary/{id}[/active]` | |
| Flight-cabin ancillaries | `GET /api/flight-cabin-ancillaries/flight/{fid}/cabin/{ccid}`, `POST`, `GET/PUT/DELETE /{id}`, `POST /price/total` (ids) | booking `ancillaryIds` = **FlightCabinAncillary ids** |

## 9. Booking & payment

| Feature | Method & path | Notes |
|---|---|---|
| **Create booking + start payment** | `POST /api/booking` | `BookingRequest`; returns `PaymentInitiateResponse {paymentId,transactionId,razorpayOrderId,amount,checkoutUrl,success}`. Gateway is hard-wired to **RAZORPAY**. Always send `[]` for empty `ancillaryIds/mealIds/seatNumbers` (null → downstream 400). Each passenger needs `seatInstanceId` |
| Verify payment | `POST /api/payments/verify` `{razorpayPaymentId}` | called by the `/booking-success/[id]` page with the id from Razorpay's redirect query |
| Payments for bookings | `POST /api/payments/batch/bookings` `number[]` | returned map is keyed by *payment* id → frontend re-keys by `dto.bookingId` |
| Booking by id | `GET /api/booking/{id}` | ⚠ enrichment fields are empty (see gaps); `flightId` actually holds the **flight-instance id** |
| My bookings | `GET /api/booking/user/history` | same caveat → frontend enriches via `/api/flight-instances/{id}` + payments batch |
| Cancel | `PATCH /api/booking/{id}/cancel` | status only (no refund/seat release/ownership check) |
| Airline bookings | `GET /api/booking/airline?search&status&flightInstanceId&sortDirection` | |
| Retry payment | `POST /api/payments/initiate` | re-uses booking id + stored amount; limited (see gaps) |

## 10. Feature → endpoint matrix (frontend)

| Frontend feature | Endpoints |
|---|---|
| Landing search widget, destinations | `GET /api/airports` (requires login today) |
| Flight results & filters | `GET /api/flights/search`, `GET /api/airlines/dropdown` |
| Booking: fare choice | `GET /api/flight-instances/{id}`, `GET /api/cabin-classes/aircraft/{a}/name/{c}`, `GET /api/fares/flight/{f}/cabin-class/{cc}`, `GET /api/baggage-policies/fare/{id}`, `GET /api/fare-rules/fare/{id}` |
| Booking: seats | `GET /api/flight-instance-cabins/flight-instance/{fi}/cabin-class/{cc}` |
| Booking: add-ons | `GET /api/flight-meals/flight/{f}`, `GET /api/flight-cabin-ancillaries/flight/{f}/cabin/{cc}` |
| Booking: summary | `POST /api/seat-instances/price/price`, `POST /api/flight-cabin-ancillaries/price/total`, `POST /api/flight-meals/price/total` |
| Booking: pay | `POST /api/booking` → Razorpay `checkoutUrl` → `/booking-success/{id}` → `POST /api/payments/verify` |
| My bookings | `GET /api/booking/user/history`, `POST /api/payments/batch/bookings`, `GET /api/flight-instances/{id}`, `PATCH /api/booking/{id}/cancel` |
| Profile | `GET /api/users/profile` |
| Airline portal | sections 4–8 + `GET /api/booking/airline` |
| Admin portal | `GET /api/airlines`, `POST /api/airlines/{id}/approve\|suspend\|ban`, cities & airports CRUD, `GET /api/users` |
