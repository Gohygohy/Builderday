# Architecture — Medicine Finder Platform

> Status: Phase 0 proposal (awaiting review). Sections marked **[Decision needed]** are open questions.

## 1. Understanding of the product

A medicine **discovery** service (not diagnosis, not reservation) that has three account types:

| Role | Core job |
|------|----------|
| Customer | Find a specific medicine (exact strength and form) in nearby verified pharmacies, compare distance, price and stock, and get notified when an unavailable medicine appears nearby. |
| Pharmacy | Keep a small, accurate public inventory (price and quantity) that references a central catalog. See anonymised local demand. |
| Admin | Verify pharmacies, curate the catalog (names, aliases, categories), moderate users, requests and reports. |

The two features that matter most are **search accuracy** (trigram plus alias search in Arabic and French) and **trustworthy results** (verified pharmacies only, quantity > 0, last-update time shown, and a disclaimer to confirm availability with the pharmacy before visiting).

## 2. High-level architecture

```
┌──────────────────────── Browser (React + Vite + TS) ────────────────────────┐
│ pages → components → hooks → services → supabase-js (anon key only)         │
│ i18n (ar RTL / fr LTR) · zod validation · Leaflet map · Realtime listener    │
└───────────────┬───────────────────────────────┬──────────────────────────────┘
                │ PostgREST (tables + RPC)       │ Realtime (notifications)
┌───────────────▼───────────────────────────────▼──────────────────────────────┐
│ Supabase                                                                     │
│  Auth ── trigger ──► profiles (role assigned server-side, never by client)   │
│  Postgres + PostGIS + pg_trgm + unaccent                                     │
│   · RLS on every table                                                       │
│   · SECURITY DEFINER RPCs: search_medicines, search_pharmacies_for_medicine, │
│     create_medicine_request, pharmacy_nearby_demand, admin_* actions         │
│   · triggers: role/status guards, inventory→request matching→notifications,  │
│     audit logging, updated_at                                                │
│  Storage: pharmacy-logos, inventory-images, medicine-images (RLS by folder)  │
│  Edge Functions (optional): email notifications, auth-level account ban      │
└──────────────────────────────────────────────────────────────────────────────┘
Hosting: Vercel (static SPA build) · Source: GitHub · DB changes: supabase/migrations
```

**Principles**
- The database is the security boundary. The frontend only ever holds the anon key, and every privileged path is an RLS policy or a `SECURITY DEFINER` function that checks `auth.uid()`.
- Business rules live in the database: uniqueness, non-negative values, "quantity 0 is not available", request matching, and notification deduplication. That way no client can bypass them.
- Geography is computed by PostGIS (`geography(Point,4326)`, `ST_DWithin`, `ST_Distance`, GiST indexes).
- The UI stays simple: few pages, one primary action per screen, mobile-first.

## 3. Technology choices

| Concern | Choice | Why |
|--------|--------|-----|
| Build / UI | React 19, Vite, TypeScript (strict), Tailwind CSS v4 | Requested |
| Routing | React Router (data-less `createBrowserRouter`) | Requested |
| Icons | lucide-react | Requested |
| Backend client | `@supabase/supabase-js` v2 | Requested |
| Validation | `zod` | Single schema source for forms and service inputs |
| Maps | `leaflet` + `react-leaflet` with OpenStreetMap tiles | Free, no API key, good mobile support |
| Geocoding | Nominatim (OSM) search and reverse, debounced, optional | No key needed. Rate-limited (1 req/s): **[Decision needed]** keep or use a paid provider |
| i18n | Small in-house typed dictionary + `I18nProvider` (no library) | Two languages. Typed keys catch missing strings at compile time, and avoids a dependency |
| Server state | Plain hooks + services (no React Query initially) | Avoids extra dependencies. Revisit if caching gets complex |
| Unit tests | Vitest + Testing Library + jsdom | Vite-native |
| DB tests | pgTAP via `supabase test db` on the local Supabase stack (Docker) | Real RLS tests without touching production |
| E2E (Phase 10) | Playwright, **optional** | Critical journeys. Will ask before adding |

## 4. Frontend folder structure

```
src/
  app/            router.tsx, providers.tsx, App.tsx
  pages/
    public/       HomePage, MedicinePage (results), NotFoundPage
    auth/         LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage
    customer/     AccountPage, RequestsPage, NotificationsPage
    pharmacy/     PharmacyDashboardPage, InventoryPage, PharmacyProfilePage, PharmacyRequestsPage
    admin/        AdminOverviewPage, AdminPharmaciesPage, AdminPharmacyDetailPage,
                  AdminMedicinesPage, AdminCategoriesPage, AdminUsersPage,
                  AdminRequestsPage, AdminReportsPage, AdminActivityPage
  components/
    ui/           Button, Input, Select, Card, Badge, Dialog, ConfirmDialog, Skeleton,
                  EmptyState, Toast, Spinner, Field
    search/       MedicineSearchBox, SuggestionList, HighlightedText
    results/      PharmacyResultCard, ResultFilters, ResultsMap
    location/     LocationIndicator, LocationPicker (map + "use my location" + address search)
    inventory/    InventoryTable, InventoryItemForm
    notifications/NotificationBell, NotificationItem
  layouts/        PublicLayout, DashboardLayout (sidebar), AuthLayout
  hooks/          useAuth, useDebounce, useGeolocation, useMedicineSuggestions,
                  usePharmacyResults, useNotifications, ...
  services/       auth.ts, medicines.ts, pharmacies.ts, inventory.ts, requests.ts,
                  notifications.ts, admin.ts, storage.ts, geocoding.ts
  lib/            supabase.ts (client), env.ts (validated env)
  types/          database.ts (generated by `supabase gen types`), domain.ts
  utils/          format.ts (price, distance, dates), text.ts (normalize/highlight)
  i18n/           ar.ts, fr.ts, I18nProvider.tsx, types.ts
  validation/     auth.ts, pharmacy.ts, inventory.ts, medicine.ts, request.ts
supabase/
  migrations/     timestamped SQL files
  tests/          pgTAP *.test.sql
  seed.sql        dev seed: categories + sample catalog, **dev only, no fake pharmacies in prod**
  functions/      (optional) send-email, admin-ban-user
```

## 5. Main pages

| Route | Access | Purpose |
|------|--------|---------|
| `/` | public | Headline, big search box with suggestions, location indicator, "how it works" (3 steps) |
| `/medicines/:id` | public | Medicine header (strength, form, Rx badge) plus pharmacy result cards, filters, sort, list/map toggle, and "Notify me" when results are empty |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | guests | Auth. Register has a Customer/Pharmacy switch |
| `/account` | customer | Profile, language, notification preferences |
| `/requests` | customer | Active / fulfilled / cancelled requests, cancel |
| `/notifications` | any signed-in | List, mark read (bell in navbar shows unread count live) |
| `/pharmacy` | pharmacy | Dashboard stats, verification status banner |
| `/pharmacy/inventory` | pharmacy | Table/cards, inline edit price and quantity, add from catalog (single dialog) |
| `/pharmacy/profile` | pharmacy | Details, hours, logo, location picker |
| `/pharmacy/requests` | pharmacy (approved) | Aggregated nearby demand |
| `/admin/*` | admin | Sidebar: Overview, Pharmacies, Medicines, Categories, Users, Requests, Reports, Activity |

## 6. Main user journeys

1. **Find a medicine (anonymous or customer).** The user opens `/` and types "para". After a 250 ms debounce, the `search_medicines` RPC returns up to 8 suggestions with the match highlighted. The user picks "Paracetamol 500 mg, tablet" and lands on `/medicines/:id`. The location prompt is a button and never automatic; it falls back to manual selection or to no location. Cards are sorted by distance (or by price if there is no location). The user filters to "≤ 5 km" and sorts by lowest price.
2. **Nothing found → request.** The empty state reads "We couldn't find this medicine in nearby pharmacies." plus **Notify me when available**. A user who isn't logged in goes to login and returns. A location is required, and the user chooses a radius (default 10 km). Calling `create_medicine_request` creates an `active` request (one per medicine per customer).
3. **Pharmacy onboarding.** Register as pharmacy, which gives role `pharmacy` and a `pending` pharmacy row. The user completes the profile and location (current location or map) and adds inventory. A banner says "Awaiting verification. Not public yet". The admin approves, the pharmacy gets a notification and appears in search, and existing stock is matched against open requests.
4. **Restock → notify.** A pharmacy sets quantity 0→12 on a medicine. A trigger finds active requests for that medicine whose area contains the pharmacy, inserts one notification per request (deduplicated), and marks those requests `fulfilled`. The customer's bell updates via Realtime.
5. **Admin moderation.** Review pending pharmacies (details and map), then approve, reject with a reason, or suspend. Each action writes to the audit log and notifies the owner. The admin also manages the catalog, aliases, and categories, handles reports, and suspends users.

## 7. Location handling (pharmacy and customer)

- **Use my current location** only runs on a click. It covers: unsupported API, insecure context (`!window.isSecureContext`), permission denied (code 1), position unavailable (2), and timeout (3, with a 10 s timeout). Each case has a translated message and a fallback to the map.
- **Manual.** A Leaflet map with a draggable marker or click-to-place, plus an optional address search (geocoding). Reverse geocoding fills the "Selected address" preview. Nothing is saved until the user presses **Confirm location**.
- Device location is a *suggestion only*: the marker stays editable before saving.
- Stored as `geography(Point,4326)` through `set_pharmacy_location(lat, lng)`, which validates the coordinate ranges.
- Public search computes distance from the **pharmacy's saved coordinates** to the customer's query point, and never stores the customer's point unless they create a request.
- Customer location lives in memory or `sessionStorage` only, never on the server, except in a request they explicitly create.

## 8. Notifications

- `notifications` table with RLS (owner reads and updates `read_at` only). Inserts are done only by triggers and definer functions.
- Types: `medicine_available`, `pharmacy_approved`, `pharmacy_rejected`, `pharmacy_suspended`, `request_expired` (optional).
- Each notification stores `type` + `data` (medicine and pharmacy ids and names) **and** a pre-rendered `title`/`message` in the recipient's language. The UI renders from `type`+`data` with the current language, falling back to the stored text.
- Deduplication: `dedupe_key text unique` (for example `avail:<request_id>`). Inserts use `ON CONFLICT DO NOTHING`.
- Realtime: the client subscribes to `postgres_changes` INSERT on `notifications` filtered by `user_id=eq.<uid>`. RLS applies to Realtime.
- Email (optional, later): a Database Webhook → Edge Function → provider (for example Resend). The service-role key stays in Edge Function secrets only. **[Decision needed]**

## 9. Internationalisation

- `I18nProvider` holds `lang ∈ {ar, fr}`, persists it to `localStorage` (and `profiles.preferred_language` when signed in), and sets `<html lang dir>`.
- Dictionaries are typed: `fr.ts` must satisfy the same `Messages` type as `ar.ts`, so a missing key is a TypeScript error.
- Tailwind logical utilities (`ms-*`, `me-*`, `ps-*`, `start-*`, `text-start`) are used everywhere so RTL works without duplicate styles. Direction-sensitive icons (arrows/chevrons) get `rtl:-scale-x-100`.
- Numbers and dates use `Intl` with `ar-MR` or `fr-MR`, and currency is MRU. **[Decision needed]**: Western (0-9) vs Arabic-Indic digits in Arabic UI. Proposal: Western digits (`ar-MR-u-nu-latn`) for readability of prices.
- Medicine search is **language-independent**. All aliases (ar/fr/en/brand) are searched regardless of UI language.

## 10. Technical challenges and mitigations

| Challenge | Mitigation |
|-----------|-----------|
| Arabic fuzzy search (diacritics, alef/ya/ta-marbuta variants) | `normalize_search_text()` in SQL (unaccent + lower + Arabic folding), stored in a generated column with a trigram GIN index. The same normalisation runs in TypeScript for highlighting. |
| Typos vs. speed | Rank on prefix match > substring > `word_similarity`. Use a `%>` threshold with GIN trigram, `LIMIT 8`, and a minimum of 2 chars. Debounce and cancel stale requests (`AbortController`). |
| Different strengths treated as one | Each row in `medicines` is one strength + one form + one package. Suggestions always show strength and form. Results are per exact `medicine_id`, with no automatic substitution. |
| Privacy of requests | Pharmacies only see aggregates (medicine, count, distance bucket) via an RPC. Raw `medicine_requests` RLS is owner-only and admin. |
| Role escalation | Role is set by an auth trigger from a whitelisted metadata value (`customer` / `pharmacy`). A `BEFORE UPDATE` trigger blocks role/status/verification changes unless `is_admin()`. |
| Duplicate notifications under concurrency | Unique `dedupe_key` + `ON CONFLICT DO NOTHING`, and the request is set to `fulfilled` in the same transaction. |
| Nominatim limits | Debounce at ≥1 s and search only on submit. Optional, because the map pin alone always works. |
| Node toolchain on this machine | The system `node` is broken (partial Arch upgrade: needs `libsimdjson.so.37`). A user-local Node is installed via `npm run env`. The fix for the system Node is `sudo pacman -Syu`. |
