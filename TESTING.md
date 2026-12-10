# Testing

## Layers
| Layer | Tool | Command | Scope |
|---|---|---|---|
| Types | TypeScript | `pnpm typecheck` | whole app |
| Unit / component | Vitest + Testing Library | `pnpm test` | utils (normalisation, highlight, formatting), hooks (geolocation errors, debounce), components (search box, filters, location picker) |
| Database / RLS | pgTAP on local Supabase | `pnpm dlx supabase test db` | constraints, RLS cases 1–10, RPC behaviour, matching and notification dedup, storage policies |
| Build | Vite | `pnpm build` | production bundle |
| Journeys | Manual checklist (Playwright optional, Phase 10) | | register → search → request → restock → notification; pharmacy approval |

## Results log
| Date | Phase | Check | Result |
|---|---|---|---|
| 2026-12-10 | 0 | Repo/tooling inspection | Done (see TASKS.md) |
