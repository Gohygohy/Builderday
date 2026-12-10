# Security Model

> Status: Phase 0 proposal. Policies are implemented in Phase 2 and verified by pgTAP tests (see TESTING.md).

## Principles
1. **Only the anon key is in the frontend.** The service-role key exists only in Supabase Edge Function secrets, if it is used at all. `.env*` files are git-ignored except `.env.example`.
2. **RLS is enabled on every public table.** The default is deny. Every policy names a role (`anon`, `authenticated`).
3. **Roles live in `public.profiles.role`.** They are never read from client-editable JWT `user_metadata`. The signup trigger whitelists `customer` and `pharmacy`. `admin` is granted only through an admin RPC or the first admin via a manual SQL statement in the deployment docs.
4. **Privileged changes go through `SECURITY DEFINER` functions.** These run with `set search_path = ''`, check `auth.uid()` and role explicitly, and are `REVOKE`d from `anon` where appropriate.
5. **Guard triggers protect sensitive columns.** Role, status, and verification fields can't be changed by a crafted PostgREST `PATCH`, even when an UPDATE policy allows the row.
6. **Suspended accounts cannot write.** `is_active_user()` is part of every INSERT/UPDATE policy, and suspended pharmacies disappear from search.

## Threats and mitigations

| Risk | Mitigation |
|---|---|
| Customer self-escalates to admin/pharmacy | Guard trigger on `profiles`. Signup whitelist |
| Pharmacy self-approves | Guard trigger on `pharmacies.verification_status`. The approve RPC is admin-only |
| Pharmacy edits another's inventory | RLS: `pharmacy_id IN (select id from pharmacies where owner_id = auth.uid())` on USING **and** WITH CHECK |
| Unverified pharmacy appears publicly | Public reads go only through `search_pharmacies_for_medicine` / `get_pharmacy_public`, which require `approved`. Base `pharmacies` and inventory tables are not readable by anon |
| Customer location leak through requests | Location rounded to ~100 m. Raw requests are readable by owner and admin only. Pharmacies get aggregated counts and distance buckets via RPC, with no IDs |
| Notification snooping | RLS `user_id = auth.uid()`, including Realtime |
| Notification spam/duplicates | Inserts only from definer code. Unique `dedupe_key` |
| Request flooding | One active request per (customer, medicine). At most 20 active per customer |
| Storage abuse | Bucket size and MIME limits. Write path must start with the caller's own pharmacy id |
| Precise unverified pharmacy coordinates | Only exposed after approval (public pharmacies have a public address by nature). **[Decision needed]** |
| SQL injection via search | Parameterised RPCs only. No dynamic SQL |
| XSS | React escaping. Highlighting is done by splitting strings, never `dangerouslySetInnerHTML` |
| Geocoding privacy | Address queries go to Nominatim only when the pharmacy user explicitly searches |

## RLS policy matrix (summary)

| Table | anon | customer | pharmacy owner | admin |
|---|---|---|---|---|
| profiles | – | R/U own (no role/status) | R/U own | R/U all |
| pharmacies | – (RPC only) | – (RPC only) | R/I/U own (no verification fields) | R/U all |
| medicine_categories | R | R | R | CRUD |
| medicines, medicine_aliases | R (active) | R | R | CRUD |
| pharmacy_inventory | – (RPC only) | – (RPC only) | CRUD own | R all, D |
| medicine_requests | – | R own, I via RPC, U (cancel) own | – (aggregate RPC) | R/U all |
| notifications | – | R/U(read_at) own | R/U own | R own |
| reports | – | I, R own | I, R own | R/U all |
| audit_logs | – | – | – | R |

## Mandatory security test cases (pgTAP)
1. Anonymous cannot read profiles, requests, notifications, or raw inventory.
2. Customer A cannot update customer B's profile.
3. Customer cannot insert or update inventory.
4. Pharmacy A cannot read, update, or delete pharmacy B's inventory.
5. Pharmacy cannot set its own `verification_status`.
6. Pharmacy (or customer) cannot set `role = 'admin'`.
7. Unverified, rejected, or suspended pharmacies are excluded from search.
8. Non-admin calling `admin_*` RPCs gets an error.
9. Customer cannot read another customer's notifications.
10. `pharmacy_nearby_demand()` returns no customer identifiers or precise locations.
Plus: storage path restrictions, zero-quantity not available, duplicate inventory rejected, notifications deduplicated.
