# Task Checklist

Legend: `[ ]` todo · `[~]` in progress · `[x]` PASSED (verified) · `[!]` BLOCKED (reason given)

## Phase 0: Inspection and planning
- [x] Inspect repository: empty directory, no git, no existing code to reuse
- [x] Inspect tooling: system `node` broken (missing `libsimdjson.so.37`); pnpm 12 standalone OK; Docker, psql 18, gh (logged in) available; no Supabase/Vercel CLI
- [x] Architecture → ARCHITECTURE.md
- [x] Database design → DATABASE.md
- [x] Security model → SECURITY.md
- [x] Folder structure, pages, journeys → ARCHITECTURE.md §4–6
- [x] Roadmap and checklist → this file
- [ ] Open questions answered by the product owner (see README "Open questions")

## Phase 1: Foundation
- [ ] Vite + React + TS (strict) scaffold
- [ ] Tailwind CSS v4 with design tokens
- [ ] React Router with layouts and role-guard placeholders
- [ ] Supabase client + validated env (`.env.example`)
- [ ] Folder structure
- [ ] UI kit: Button, Input, Field, Card, Badge, Dialog/ConfirmDialog, Skeleton, EmptyState, Toast, Spinner
- [ ] i18n provider (ar RTL / fr LTR), typed dictionaries, language switch
- [ ] Vitest setup + first tests
- Verify: `tsc` clean, build OK, dev server starts, no console errors, responsive shell, Supabase connection ([!] until credentials)

## Phase 2: Database and security
- [ ] Local Supabase stack (CLI via pnpm dlx + Docker)
- [ ] Migrations: extensions, enums, tables, constraints, indexes
- [ ] Search normalisation + trigram indexes
- [ ] RLS policies + guard triggers + helper functions
- [ ] RPCs (search, results, requests, demand, admin, stats)
- [ ] Inventory → request matching → notifications trigger
- [ ] Storage buckets + policies
- [ ] Dev seed (categories + catalog with ar/fr aliases)
- [ ] pgTAP: 10 mandatory security cases + constraints + matching
- [ ] Generate TS types

## Phase 3: Authentication and profiles
- [ ] Register (customer / pharmacy), login, logout, forgot/reset password
- [ ] `AuthProvider` with session persistence, profile loading
- [ ] Protected routes by role; suspended-account screen
- [ ] Account page (name, phone, language, notification prefs)
- Verify: each account type, invalid credentials, unauthorized routes, persistence

## Phase 4: Medicine search
- [ ] `MedicineSearchBox` (debounce 250 ms, abort stale, keyboard nav, ARIA combobox)
- [ ] Highlighting (normalisation-aware)
- [ ] Empty / loading / error states
- Verify: full, partial, alias, Arabic, French, typos, rapid typing (request count)

## Phase 5: Location and results
- [ ] `useGeolocation` (all error cases) + location indicator + manual map picker
- [ ] Results RPC integration, cards, distance/price/qty/updated, disclaimer, Rx badge
- [ ] Filters (max distance, min/max price, min qty) + sort (distance, price, quantity), combined
- [ ] List/map toggle
- Verify: multiple pharmacies, distances, sorting, filters alone and combined, no location, zero stock, unverified excluded

## Phase 6: Pharmacy dashboard and inventory
- [ ] Dashboard stats + verification banner
- [ ] Profile form, hours, logo upload
- [ ] Location picker: "Use my current location" + manual map + address search + reverse geocode + confirm
- [ ] Inventory: add from catalog, inline price/qty edit, list/unlist, delete (confirm), search/filter/sort, image upload
- Verify: CRUD, duplicates rejected, upload limits, cross-pharmacy isolation, geolocation error cases (tests)

## Phase 7: Requests and notifications
- [ ] "Notify me when available" flow, radius select
- [ ] My requests (active / fulfilled / cancelled), cancel
- [ ] Pharmacy nearby demand page
- [ ] Notification bell + page, Realtime, read/unread
- Verify: end-to-end match, geo matching, no duplicates, privacy, cancellation, zero-qty doesn't fulfil

## Phase 8: Admin
- [ ] Overview stats
- [ ] Pharmacies: list/filter, details + map, approve/reject/suspend
- [ ] Medicines + aliases + categories CRUD, deactivate duplicates
- [ ] Users: list, suspend/reactivate
- [ ] Requests monitoring, reports review, activity (audit log)
- Verify: permissions, workflow, unauthorized access, audit entries

## Phase 9: UI/UX refinement
- [ ] Page-by-page review (mobile / tablet / desktop), RTL + LTR, a11y (labels, focus, contrast), empty/error states

## Phase 10: Final testing and deployment
- [ ] typecheck, build, unit + DB tests, journeys on real Supabase, Lighthouse
- [ ] Vercel config (SPA rewrites), env vars, deployment docs, first-admin bootstrap
