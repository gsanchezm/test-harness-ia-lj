# TEST_PLAN.md

Working contract for the OmniPizza harness. Created from live discovery of the SUT.
Feature code may start only after this file exists. Evidence is tagged; inferred facts
are marked `inference` and are never treated as confirmed.

Evidence tags: `openapi` (declared in `/api/openapi.json`, runtime not verified) ·
`probe:api` (live HTTP probe with real headers/auth) · `probe:net` (observed in browser network
log) · `ui` (observed in the running UI) · `inference` (derived, not observed).

---

## 1. Scope

- **UI_URL**: https://omnipizza-frontend.onrender.com/
- **API_URL**: https://omnipizza-backend.onrender.com
- **Domain**: "OmniPizza QA Platform" (`openapi` title) — a pizza ordering web app built as a
  QA training SUT. A user logs in, browses a pizza catalog, customizes and adds pizzas to a
  cart, checks out with a market-specific delivery + payment form, and edits a profile.
- **SauceDemo-style behavior users**: login exposes 5 fixed users whose behavior varies
  (`standard`, `locked_out`, `problem`, `performance_glitch`, `error`). Only `standard` is
  exercised so far.
- **Markets**: US / MX / CH / JP, selectable at login; drive currency, tax, tip and required
  checkout fields (`ui` + `openapi` `CountryInfo`).
- **Auth**: HTTP Bearer (JWT). Confirmed credential `standard_user` / `pizza123`
  (`ui` prefilled + `probe:curl` login `200`).

---

## 2. Discovered UI map

Rendered by React; routes are client-side. Selectors below are **stable `data-testid`s**
(the app is densely instrumented — 86 testids on the catalog alone). Locators must be kept
inside their Page Object per AGENTS.md.

| Route | Purpose | Key stable selectors (patterns) | Shared? |
|-------|---------|--------------------------------|---------|
| `/` (login) | Auth gate: username/password, market picker, quick-login | `login-button-desktop`, `user-<username>` (quick login x5), market flag buttons | — |
| `/catalog` | Browse/search/filter pizzas; customizer modal; cart sidebar | `screen-catalog`, `search-pizza-desktop`, `category-{all,popular,veggie,meat,sides}`, `pizza-card-{id}-desktop`, `add-to-cart-{id}-desktop`, `pizza-price-{id}` | uses MenuPage |
| customizer (modal on `/catalog`) | Choose size (Required) + toppings; confirm add | `size-{small,medium,large,family}`, `topping-{name}`, `customizer-price`, `confirm-add-to-cart`, `customizer-close` | — |
| cart sidebar (on `/catalog`) | Line items, qty steppers, totals | `cart-sidebar`, `cart-item-{id}`, `cart-qty-{minus,plus}-{id}`, `cart-qty-{id}`, `cart-subtotal-value`, `cart-total-value`, `cart-checkout-btn`, `nav-cart-count` | — |
| `/checkout` | Delivery form + payment + tip + order summary + place order | `screen-checkout`, `address-desktop`, `zip-code`, `full-name-desktop`, `phone-desktop`, `payment-{card,cash}`, `card-{holder,number,expiry,cvv}`, `order-tip-{0,5,10,15}`, `order-total`, `place-order-btn-desktop`, `order-item-{edit,remove}-{id}` | uses MenuPage |
| `/order-success` | Order confirmation after a successful checkout | `screen-order-success`, `order-success-title-desktop`, `order-id` (`#ORDER-…`), `back-to-catalog-desktop` | uses MenuPage |
| `/profile` | Edit personal info; delete account. **Save fires a native `alert("Profile saved")`** | `screen-profile`, `profile-fullname-desktop`, `profile-phone`, `profile-address-desktop`, `profile-notes`, `profile-save-btn-desktop`, `profile-cancel-btn`, `delete-account-btn` | uses MenuPage |

**Shared components**

- **`MenuPage`** — **needed.** A persistent header nav renders on every authenticated page:
  `nav-logo`, `nav-catalog`, `nav-checkout`, `nav-profile`, `logout-btn`, plus `mobile-menu-btn`.
  It is the app shell, not a feature — modeled once as `MenuPage`. Note: `nav-cart-count` renders
  only when the cart has items, and the username is shown as banner text without its own testid
  (locate via `getByRole('banner').getByText(username)`).

**Risks / unknowns (UI)**

- **Responsive split**: many controls are suffixed `-desktop` and a `mobile-menu-btn` exists,
  implying separate mobile testids. Page Objects must target one viewport deliberately;
  default to desktop unless a slice states otherwise.
- Pizza ids are `p01`..`p12` on first load; treat the id set as data, not hard-coded.
- 1–2 console errors appear on load (non-blocking so far); watch when adding UI specs.
- render.com free tier cold-starts the backend (slow first request); allow generous timeouts.
- **Checkout prefill race**: name/phone/address prefill from the profile asynchronously and may
  be empty when the page mounts under fast automation — fill delivery fields explicitly (done in
  `CheckoutFlow`), do not rely on prefill.
- **Profile save dialog**: capture the native `alert` via `page.waitForEvent('dialog')` before
  clicking save (done in `ProfilePage.save()`), else it is auto-dismissed.

---

## 3. Discovered API map

FastAPI app; all feature endpoints under `/api/*`. Spec at `/api/openapi.json`, docs at
`/api/docs`, health at `/health` (`openapi` + prior discovery). 22 operations total.

| Endpoint | Method | Auth | Confirmed status / shape | Evidence |
|----------|--------|------|--------------------------|----------|
| `/health` | GET | none | up | `openapi` (prior probe) |
| `/api/auth/login` | POST | none | `200` `{access_token, token_type:"bearer", username, behavior}`; bad creds `401` | **probe:api** |
| `/api/auth/users` | GET | none | lists 5 behavior users | `openapi` (prior probe) |
| `/api/auth/profile` | GET | Bearer | `UserProfile{username,behavior,description}` | `openapi` |
| `/api/countries` | GET | none | `200`, `CountryInfo[]` (MX/US/CH/JP) | **probe:api** |
| `/api/pizzas` | GET | Bearer + `X-Country-Code` | `200` `{pizzas[],country_code,currency}`; missing header `400`; no token `403` | **probe:api** |
| `/api/users/me/profile` | GET | Bearer | `200` `UserProfileDetails` | **probe:api** |
| `/api/users/me/profile` | PATCH | Bearer | `200`, returns updated profile | **probe:api** |
| `/api/cart` | GET | Bearer + `X-Country-Code` | `200` `{username,country_code,cart_items[],updated_at}` | **probe:api** |
| `/api/cart` | POST | Bearer | seed cart (atomic test setup), `CartItem[]` | `openapi` |
| `/api/checkout` | POST | Bearer + `X-Country-Code` | `200` `OrderSummary{order_id,total,items,…}` | **probe:api** |
| `/api/orders` | GET | Bearer | `200` `{orders[]}` | **probe:api** |
| `/api/orders/{order_id}` | GET | Bearer | `OrderSummary` | `openapi` |
| `/api/profile` | POST | Bearer | seed editable profile (atomic test setup) | `openapi` |
| `/api/store/market` | POST | Bearer | set active market (atomic test setup) | `openapi` |
| `/api/session` | GET | Bearer | `TestSessionStateResponse` | `openapi` |
| `/api/session/reset` | POST | Bearer | reset session + profile to clean slate | `openapi` |
| `/api/debug/{latency-spike,cpu-load,metrics,info}` | GET | none | debug/observability | `openapi` |

**Notes**

- **`X-Country-Code` header is mandatory** on `GET /api/pizzas` and `GET /api/cart` (valid:
  `MX`/`US`/`CH`/`JP`); without it → `400`. The harness sets it at the request-context level
  (`shared/apiAuth.ts`), so `Service` classes stay header-agnostic.
- `CheckoutRequest` carries market-specific fields via `anyOf` (`zip_code`/`plz`/`prefectura`/
  `colonia`, and localized tip `propina`/`tip`/`trinkgeld`/`chip`). Required fields per market come
  from `CountryInfo.required_fields` — only **US** (`zip_code`) is confirmed live; MX/CH/JP remain
  `inference`. Checkout accepts `items` in the body, so it does **not** require a pre-seeded cart.
- Atomic test-setup endpoints (`POST /api/cart`, `POST /api/profile`, `POST /api/store/market`,
  `POST /api/session/reset`) are the intended deterministic seeding/teardown seam for tests.
- **Confirmed live this session (`probe:api`)**: login (incl. bad-creds `401`), countries, pizzas
  (GET + no-auth `403`), profile (GET + PATCH), cart (GET), checkout (POST → `OrderSummary`), orders
  (GET). Still `openapi`-only (unprobed): `auth/profile`, `orders/{id}`, and the atomic-setup writes.

---

## 4. Proposed slices

Slices are logical verticals; the harness has no `features/` dir — files land in
`pages/ services/ flows/ data/ tests/ui/ tests/api/` per AGENTS.md.

| Slice (folder) | Class prefix | Why it exists | Expected files (later) | Layer |
|----------------|--------------|---------------|------------------------|-------|
| `auth` | `Auth` | Login gate + behavior users; entry for all UI flows | `pages/AuthPage.ts`, `flows/AuthFlow.ts`, `services/AuthService.ts`, `tests/ui/auth.spec.ts`, `tests/api/auth.api.spec.ts` | UI + API |
| `catalog` | `Catalog` | Browse/search/filter + customizer + cart sidebar | `pages/CatalogPage.ts`, `services/PizzaService.ts`, `services/CountriesService.ts`, `tests/ui/catalog.spec.ts`, `tests/api/catalog.api.spec.ts` | UI + API |
| `checkout` | `Checkout` | Delivery + payment + tip -> place order | `pages/CheckoutPage.ts`, `pages/OrderSuccessPage.ts`, `flows/CheckoutFlow.ts`, `services/OrdersService.ts`, `tests/ui/checkout.spec.ts`, `tests/api/checkout.api.spec.ts` | UI + API |
| `profile` | `Profile` | Edit/save editable profile | `pages/ProfilePage.ts`, `services/ProfileService.ts`, `tests/ui/profile.spec.ts`, `tests/api/profile.api.spec.ts` | UI + API |

**Shared (not a slice)**: `pages/MenuPage.ts` (app-shell nav) + `tests/ui/menu.spec.ts` nav smoke;
`services/CountriesService.ts` (GET `/api/countries`); `shared/apiAuth.ts` (builds Bearer +
`X-Country-Code` request contexts for API specs). `CartService` was **not** created — no cart API
case is in the matrix (KISS); add it when a cart API scenario is planned.

---

## 5. Test matrix

Priority: `smoke` = must-pass gate; `regression` = broader coverage.
All rows below are **implemented and passing** (15 tests: 7 ui + 8 api). Evidence reflects live
confirmation this session.

| ID | Layer | Slice | Priority | Scenario | Preconditions | Expected result | Files | Evidence |
|----|-------|-------|----------|----------|---------------|-----------------|-------|----------|
| S1 | ui | auth | smoke | `standard_user`/`pizza123` login lands on `/catalog` | app up | login succeeds and routes to `/catalog` | AuthPage, AuthFlow, auth.spec | `ui` |
| S2 | ui | menu | smoke | Nav links route to catalog/checkout/profile; header shows username; logout returns to `/` | logged in | correct routes; banner shows username | MenuPage, menu.spec | `ui` |
| S3 | ui | catalog | smoke | Catalog lists pizzas with name + price | logged in | >=1 `pizza-card-*` with price | CatalogPage, catalog.spec | `ui` |
| U4 | ui | catalog | regression | Add pizza via customizer (size Required) updates cart | logged in | `cart-item-*` visible, `nav-cart-count` = 1, total visible | CatalogPage, catalog.spec | `ui` |
| U5 | ui | catalog | regression | Category filter + search narrow the grid | logged in | filtered count < all, > 0 | CatalogPage, catalog.spec | `ui` |
| U6 | ui | checkout | regression | Add pizza, fill delivery + card, place order | logged in | routes to `/order-success` with `order-id` | CheckoutPage, OrderSuccessPage, CheckoutFlow, checkout.spec | `ui` |
| U7 | ui | profile | regression | Edit + save notes persists after reload | logged in | `alert("Profile saved")`; value shown on reload | ProfilePage, profile.spec | `ui` |
| A1 | api | auth | smoke | `POST /api/auth/login` valid creds | — | `200`, `access_token` + `behavior:"standard"` | AuthService, auth.api.spec | **probe:api** |
| A2 | api | auth | regression | `POST /api/auth/login` bad creds | — | `401`, no token | AuthService, auth.api.spec | **probe:api** |
| A3 | api | catalog | smoke | `GET /api/pizzas` (Bearer + `X-Country-Code`) | token + market | `200`, `pizzas[]` + `currency` | PizzaService, catalog.api.spec | **probe:api** |
| A4 | api | catalog | regression | `GET /api/pizzas` without token (market header set) | — | `403` | PizzaService, catalog.api.spec | **probe:api** |
| A5 | api | profile | smoke | `GET /api/users/me/profile` with Bearer | token | `200`, `username:"standard_user"` | ProfileService, profile.api.spec | **probe:api** |
| A6 | api | checkout | regression | `POST /api/checkout` valid `CheckoutRequest` | token + market | `200` `OrderSummary` (`order_id`, `total`) | OrdersService, checkout.api.spec | **probe:api** |
| A7 | api | profile | regression | `PATCH /api/users/me/profile` updates address (restored in `finally`) | token | `200`, echoes updated address | ProfileService, profile.api.spec | **probe:api** |
| A8 | api | catalog | regression | `GET /api/countries` markets | — | `200`, includes MX/US/CH/JP | CountriesService, catalog.api.spec | **probe:api** |

---

## 6. Slice order

All planned slices are **implemented** in this order (each verified before the next):

1. ✅ **`auth`** (S1, A1, A2) — login gate; unblocks every UI flow.
2. ✅ **`menu`** (S2) + **`catalog`** (S3, U4, U5, A3, A4, A8) — nav shell + browse/cart + API reads.
3. ✅ **`checkout`** (U6, A6) — end-to-end order via UI and `POST /api/checkout`.
4. ✅ **`profile`** (U7, A5, A7) — edit/save via UI and `GET`/`PATCH` profile.

Next candidates (not yet planned): non-standard behavior users, cross-market checkout (MX/CH/JP),
mobile viewport, and the atomic-setup endpoints as a deterministic seeding seam.

---

## 7. Blocked / unknown

- **Non-standard behavior users**: `locked_out_user`, `problem_user`, `performance_glitch_user`,
  `error_user` exist (login quick-login + `/api/auth/users`) but their runtime effects are
  **unobserved**. No assertions on their behavior yet.
- **Still `openapi`-only writes** (not yet probed): the atomic-setup endpoints `POST /api/cart`,
  `POST /api/profile`, `POST /api/store/market`, `POST /api/session/reset`. Probe before asserting.
  (`POST /api/checkout` and `PATCH /api/users/me/profile` are now confirmed — see §3/§5.)
- **Unobserved GETs**: `/api/session`, `/api/orders/{id}`, `/api/auth/profile` — declared, not yet
  hit live. (`/api/cart` and `/api/orders` are confirmed.)
- **Shared-user state**: all specs use `standard_user`. Profile writes are split to avoid collisions —
  U7 (ui) edits `notes`, A7 (api) edits `address` and restores it in `finally` — so they stay
  independent even running in parallel. No spec asserts another's mutated field.
- **Cross-market checkout fields**: only US `zip-code` seen in the UI. Exact required fields for
  MX (`colonia`) / CH (`plz`) / JP (`prefectura`) and localized tip fields are `inference` from
  `CountryInfo` until probed.
- **Mobile viewport**: `-desktop` / `mobile-menu-btn` split implies a separate mobile testid set,
  not yet mapped.
- **Debug endpoints** (`/api/debug/*`): purpose is observability/chaos; out of scope until a
  reliability slice needs them.

---

## Delivery pointer

All four slices (`auth`, `menu`+`catalog`, `checkout`, `profile`) are implemented and green
(15 tests). Next prompt: **`prompts/05-fixtures-di.md`** — promote the login / `X-Country-Code`
context setup (currently in `AuthFlow` and `shared/apiAuth.ts`) into Playwright fixtures.
Note: prompt 05 still references a `src/features/*` layout and must be refactored to the harness
layout (`src/pages|services|flows|tests`) before running, per the same decision applied to 03/04.
