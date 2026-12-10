# Testing

## Layers
| Layer | Tool | Command | Scope |
|---|---|---|---|
| Types | TypeScript | `npm run typecheck` | whole app |
| Unit / component | Vitest + Testing Library | `npm run test` | utils (normalisation, highlight, formatting), hooks (geolocation errors, debounce), components (search box, filters, location picker) |
| Database / RLS | pgTAP on local Supabase | `npx supabase test db` | constraints, RLS cases 1–10, RPC behaviour, matching and notification dedup, storage policies |
| Build | Vite | `npm run build` | production bundle |
| Journeys | Manual checklist (Playwright optional, Phase 10) | | register → search → request → restock → notification; pharmacy approval |

## Results log
| Date | Phase | Check | Result |
|---|---|---|---|
| 2026-12-10 | 0 | Repo/tooling inspection | Done (see TASKS.md) |
| 2026-12-10 | 1 | `npm run typecheck` | PASSED |
| 2026-12-10 | 1 | `npm test` (9 tests) | PASSED |
| 2026-12-10 | 1 | `npm run build` | PASSED |
| 2026-12-10 | 1 | Headless Chromium console + screenshots (mobile/desktop, RTL) | PASSED |
| 2026-12-10 | 1 | Supabase connectivity (auth health, CLI link) | PASSED |
