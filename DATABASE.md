# Database Design

> Status: Phase 0 proposal. Implemented in Phase 2 as SQL migrations in `supabase/migrations/`.

Extensions: `postgis`, `pg_trgm`, `unaccent` (in schema `extensions`), `pgcrypto` (for `gen_random_uuid`, built into PG13+).

## Enums

| Enum | Values |
|------|--------|
| `app_role` | `customer`, `pharmacy`, `admin` |
| `account_status` | `active`, `suspended` |
| `verification_status` | `pending`, `approved`, `rejected`, `suspended` |
| `request_status` | `active`, `fulfilled`, `cancelled`, `expired` |
| `notification_type` | `medicine_available`, `pharmacy_approved`, `pharmacy_rejected`, `pharmacy_suspended`, `request_expired` |
| `report_status` | `open`, `resolved`, `dismissed` |
| `report_target` | `pharmacy`, `inventory_item`, `medicine` |
| `alias_language` | `ar`, `fr`, `en`, `other` |
| `alias_kind` | `generic`, `brand`, `common`, `misspelling` |
| `ui_language` | `ar`, `fr` |

## Tables

### 1. `profiles`: one row per auth user
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | FK → `auth.users(id)` ON DELETE CASCADE |
| role | app_role NOT NULL default `customer` | Set by the signup trigger. Only an admin can change it |
| status | account_status NOT NULL default `active` | Only an admin can change it |
| full_name | text | 1–120 chars |
| phone | text | optional |
| preferred_language | ui_language default `ar` | |
| notify_email | boolean default false | notification preference |
| created_at / updated_at | timestamptz | |

Indexes: `(role)`, `(status)`.

### 2. `pharmacies`: one per pharmacy account
| Column | Type | Notes |
|---|---|---|
| id | uuid PK default gen_random_uuid() | |
| owner_id | uuid NOT NULL UNIQUE | FK → profiles(id) ON DELETE CASCADE (one pharmacy per account) |
| name | text NOT NULL | 2–120 chars |
| description | text | ≤ 1000 |
| phone | text | |
| address | text | |
| location | geography(Point,4326) | NULL until set. Required before approval |
| working_hours | jsonb | `{ "mon": [["08:00","22:00"]], ... }`, validated by a CHECK on its shape |
| logo_path | text | Storage path in `pharmacy-logos` |
| verification_status | verification_status NOT NULL default `pending` | Only changed via the admin RPC |
| status_reason | text | rejection or suspension reason |
| verified_at, verified_by | timestamptz, uuid FK → profiles | |
| created_at / updated_at | timestamptz | |

Indexes: GiST `(location)`, `(verification_status)`.

### 3. `medicine_categories`
| id uuid PK · slug text UNIQUE · name_ar text NOT NULL · name_fr text NOT NULL · created_at |

### 4. `medicines`: central catalog; one row = one **exact product presentation**
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| generic_name | text NOT NULL | INN, e.g. "Paracétamol" |
| brand_name | text | e.g. "Doliprane". NULL = generic |
| active_ingredient | text NOT NULL | e.g. "paracetamol". Combinations as "amoxicillin + clavulanic acid" |
| strength | text NOT NULL | e.g. "500 mg", "250 mg/5 ml" |
| dosage_form | text NOT NULL | e.g. tablet, syrup, injection (controlled list in the UI) |
| package_info | text | e.g. "Box of 16 tablets" |
| category_id | uuid FK → medicine_categories ON DELETE SET NULL | |
| requires_prescription | boolean NOT NULL default false | shows an Rx warning |
| image_path | text | `medicine-images` bucket |
| is_active | boolean NOT NULL default true | soft-delete for incorrect/duplicate entries |
| search_text | text GENERATED (normalized generic + brand + ingredient + strength) | |
| created_at / updated_at | timestamptz | |

Constraints: UNIQUE `(lower(generic_name), lower(coalesce(brand_name,'')), lower(strength), lower(dosage_form), lower(coalesce(package_info,'')))` as a unique index. This stops identical duplicates but keeps different strengths and forms separate.
Indexes: GIN trigram on `search_text`, `(category_id)`, partial `(is_active)`.

### 5. `medicine_aliases`
| id uuid PK · medicine_id uuid FK → medicines ON DELETE CASCADE · alias text NOT NULL · language alias_language · kind alias_kind · normalized text GENERATED (`normalize_search_text(alias)`) · created_at |

Constraints: UNIQUE `(medicine_id, normalized)`. Index: GIN trigram on `normalized`.
Examples: `باراسيتامول` (ar, generic), `Doliprane` (fr, brand), `paracetamole` (misspelling).

### 6. `pharmacy_inventory`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| pharmacy_id | uuid NOT NULL FK → pharmacies ON DELETE CASCADE | |
| medicine_id | uuid NOT NULL FK → medicines ON DELETE RESTRICT | |
| price | numeric(10,2) NOT NULL CHECK (price >= 0) | MRU |
| quantity | integer NOT NULL CHECK (quantity >= 0) | |
| is_listed | boolean NOT NULL default true | false = hidden / "remove from public inventory" |
| image_path | text | optional, `inventory-images` |
| expiry_date | date | optional |
| batch_number | text | optional |
| created_at / updated_at | timestamptz | `updated_at` is shown as "last stock update" |

Constraints: **UNIQUE `(pharmacy_id, medicine_id)`** (no duplicate items).
"Available" ≡ `is_listed AND quantity > 0 AND pharmacy.verification_status = 'approved' AND owner.status = 'active' AND medicine.is_active`.
Indexes: `(medicine_id) WHERE is_listed AND quantity > 0`, `(pharmacy_id)`.

### 7. `medicine_requests`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| customer_id | uuid NOT NULL FK → profiles ON DELETE CASCADE | |
| medicine_id | uuid NOT NULL FK → medicines | |
| location | geography(Point,4326) NOT NULL | stored **rounded to ~100 m (3 decimals)**, never exposed beyond the owner and admins |
| radius_km | numeric(5,1) NOT NULL CHECK (radius_km BETWEEN 1 AND 50) default 10 | |
| status | request_status NOT NULL default `active` | |
| fulfilled_at | timestamptz | |
| fulfilled_by_pharmacy_id | uuid FK → pharmacies ON DELETE SET NULL | |
| expires_at | timestamptz NOT NULL default now() + 30 days | **[Decision needed]** duration |
| created_at / updated_at | timestamptz | |

Constraints: partial UNIQUE `(customer_id, medicine_id) WHERE status = 'active'`.
Indexes: GiST `(location)`, `(medicine_id) WHERE status = 'active'`.

### 8. `notifications`
| id uuid PK · user_id uuid FK → profiles ON DELETE CASCADE · type notification_type · title text · message text · medicine_id uuid FK NULL · pharmacy_id uuid FK NULL · request_id uuid FK NULL · data jsonb default '{}' · dedupe_key text UNIQUE NULL · read_at timestamptz NULL · created_at |

Indexes: `(user_id, created_at desc)`, partial `(user_id) WHERE read_at IS NULL`.
Added to the `supabase_realtime` publication.

### 9. `pharmacy_verification_documents`: **not in the initial scope** (requires a decision; see questions).

### 10. `reports`
| id uuid PK · reporter_id uuid FK → profiles ON DELETE SET NULL · target_type report_target · target_id uuid · reason text NOT NULL (enum-like: wrong_price, out_of_stock, wrong_info, suspicious, other) · details text ≤ 1000 · status report_status default open · resolved_by uuid · resolved_at · resolution_note · created_at |

Indexes: `(status, created_at)`.

### 11. `audit_logs`
| id bigint identity PK · actor_id uuid NULL · action text NOT NULL · entity_type text · entity_id uuid · details jsonb · created_at |

Written only by triggers and definer functions. Readable by admins only. No UPDATE/DELETE policies (append-only).

## Relationships

```
auth.users 1─1 profiles 1─0..1 pharmacies 1─* pharmacy_inventory *─1 medicines *─0..1 medicine_categories
profiles 1─* medicine_requests *─1 medicines          medicines 1─* medicine_aliases
profiles 1─* notifications (→ medicine, pharmacy, request optional)
profiles 1─* reports ; audit_logs → profiles (actor)
```

## Functions (RPC) and triggers

| Name | Kind | Purpose |
|---|---|---|
| `normalize_search_text(text)` | IMMUTABLE SQL | lower + unaccent + Arabic folding (strip tashkeel/tatweel, أإآ→ا, ة→ه, ى→ي, ؤ→و, ئ→ي) |
| `is_admin()`, `current_role()`, `is_active_user()` | STABLE SECURITY DEFINER | Helpers for RLS (avoid recursive RLS on profiles) |
| `handle_new_user()` | trigger on auth.users | Creates profile. Role = metadata `account_type` only if ∈ {customer, pharmacy}, otherwise customer. Pharmacy accounts also get a `pending` pharmacies row |
| `guard_profile_update()` | BEFORE UPDATE trigger | Non-admins cannot change `role`/`status` |
| `guard_pharmacy_update()` | BEFORE UPDATE trigger | Non-admins cannot change `verification_status`/`verified_*`/`owner_id` |
| `search_medicines(q, limit)` | STABLE, invoker | Suggestions: id, display fields, matched alias, score |
| `search_pharmacies_for_medicine(medicine_id, lat, lng, max_km, min_price, max_price, min_qty, sort)` | SECURITY DEFINER | Available stock in approved pharmacies, `ST_Distance` in metres, filters and sort, LIMIT 100 |
| `get_pharmacy_public(id)` | SECURITY DEFINER | Public fields of an approved pharmacy |
| `set_pharmacy_location(lat, lng)` | SECURITY DEFINER | Owner sets their own location (range-checked) |
| `create_medicine_request(medicine_id, lat, lng, radius_km)` | SECURITY DEFINER | Rounds the location, enforces one active request per medicine, rate limit (≤ 20 active per customer) |
| `cancel_medicine_request(id)` | invoker (RLS) | Owner only, active → cancelled |
| `pharmacy_nearby_demand()` | SECURITY DEFINER | For the caller's approved pharmacy: active requests whose circle contains the pharmacy, grouped by medicine → count, min distance rounded to 0.5 km, oldest date. No customer data |
| `match_requests_for_inventory()` | AFTER INSERT/UPDATE trigger on pharmacy_inventory | When an item becomes available (qty 0→>0, unlisted→listed, or insert with qty>0) in an approved pharmacy, notify matching active requests and set them `fulfilled` |
| `admin_set_pharmacy_status(id, status, reason)` | SECURITY DEFINER, admin-only | Approve/reject/suspend + audit + notification. On approve, runs matching for existing stock |
| `admin_set_user_status(id, status)` / `admin_set_user_role(id, role)` | SECURITY DEFINER, admin-only | + audit. Cannot demote the last admin or yourself |
| `admin_stats()` | SECURITY DEFINER, admin-only | Overview counts |
| `pharmacy_dashboard_stats()` | SECURITY DEFINER | Counts for the caller's pharmacy (low stock threshold ≤ 5) |
| `set_updated_at()` | trigger | |
| `audit_*` triggers | trigger | Catalog changes (medicines, aliases, categories) are logged |

Requests also expire: `status='active' AND expires_at < now()` is treated as expired in every query, and is persisted lazily or by a `pg_cron` job if it is available.

## Storage buckets

| Bucket | Public read | Write |
|---|---|---|
| `pharmacy-logos` | yes | owner, path `{pharmacy_id}/...`. Max 2 MB, jpeg/png/webp |
| `inventory-images` | yes | owner, path `{pharmacy_id}/...`. Max 2 MB, jpeg/png/webp |
| `medicine-images` | yes | admin only |
