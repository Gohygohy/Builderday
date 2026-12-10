# Medicine Finder

Find medicines in nearby verified pharmacies, sorted by distance, with price, stock and last-update time. Arabic (RTL) and French (LTR).
Stack: React + Vite + TypeScript + Tailwind · Supabase (Postgres/PostGIS, Auth, Storage, RLS, Realtime) · Vercel.

> This is a discovery service, not a reservation or medical advice. Always confirm availability with the pharmacy.

## Docs
[ARCHITECTURE](ARCHITECTURE.md) · [DATABASE](DATABASE.md) · [SECURITY](SECURITY.md) · [TASKS](TASKS.md) · [TESTING](TESTING.md)

## Setup
Requires Node ≥ 20.
```bash
npm install
cp .env.example .env.local   # fill in Supabase URL + anon key (never the service-role key)
npm run dev
```
Scripts: `dev`, `build`, `preview`, `typecheck`, `test`.

> On the original dev machine the system Node is broken (partial Arch upgrade). A local Node 22 lives in `~/.local/opt/node22`: `export PATH=$HOME/.local/opt/node22/bin:$PATH`.

## Open questions (product owner)
1. Brand name (placeholder: "دواؤك / Trouve ton médicament") and default language (currently Arabic).
2. Are approved pharmacies' exact coordinates public (needed for directions)? Proposal: yes for approved, hidden otherwise.
3. Geocoding: Nominatim (free, rate-limited) OK, or a paid provider?
4. Request lifetime (proposal 30 days) and default radius (10 km).
5. Pharmacy verification documents: upload required, or manual admin check only (proposal: manual for v1)?
6. Email notifications in v1 (needs a provider such as Resend), or in-app only?
7. Arabic UI digits: Western 0-9 (proposal) or Arabic-Indic?
8. Catalog source: is there an official Mauritanian medicine list to import, or will admins enter it?
