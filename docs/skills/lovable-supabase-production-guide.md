# Lovable + Supabase — Production Coding Guidance

> Copy‑paste ready guidance for Lovable to generate clean, efficient, production‑ready code using Supabase (database + Auth) and Supabase Edge Functions. This document intentionally omits CI/CD complexity and focuses on simple, practical coding rules, templates, and examples.

---

## Table of contents
1. Executive summary
2. Architecture & flow (simple)
3. Project structure
4. Environment / secrets
5. Database schema rules & templates
6. Row Level Security (RLS) — rules & examples
7. Authentication & profiles pattern
8. Edge Function rules, templates & examples
9. API conventions and response format
10. Validation & error handling patterns
11. Query & performance tips
12. Logging & observability
13. Common mistakes to avoid
14. Copy‑paste templates (SQL, Edge Function, Zod)
15. Minimal checklist for production readiness

---

## 1. Executive summary
This is a compact, actionable rulebook for generating production‑ready Supabase + Edge Function code from Lovable. Keep frontend code (Lovable) limited to UI and API calls. Put all business logic in small, single‑purpose Edge Functions. Enforce security with Row Level Security (RLS) and server‑side validation. Use environment variables / secrets and never expose the service role key in the frontend.

---

## 2. Architecture & flow (simple)
```
Lovable UI (client)  --(anon key or function call)-->  Edge Function  --(service role)-->  Supabase DB
```
Rules:
- Lovable UI only displays and calls APIs.
- Edge Functions contain validation, authorization checks, and DB writes.
- Database enforces integrity (FKs, constraints) and RLS.

---

## 3. Project structure (recommended)
```
my-app/
  supabase/
    functions/
      create-order/
        index.ts
      get-orders/
        index.ts
      webhook-handler/
        index.ts
    migrations/
      2026XXXX_create_tables.sql
  src/   # Lovable frontend code (generated UI)
  .env
  README.md
```
Rules:
- One Edge Function = one folder = one responsibility.
- Keep SQL migrations in `supabase/migrations/`.

---

## 4. Environment / secrets
Always use env vars and the Supabase secrets store for production Edge Functions. Never hardcode secrets.

Common env vars (example names):
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (frontend safe)
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `STRIPE_SECRET_KEY` (server)

Access inside Deno Edge Functions:
```ts
const url = Deno.env.get('SUPABASE_URL');
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
```

Rule: If a secret is shown or suggested by Lovable, ensure Lovable stores/uses it via the project's secrets UI rather than embedding it in chat.

---

## 5. Database schema rules & templates
Rules:
- Use `uuid` primary keys.
- Add `created_at` and `updated_at` timestamptz columns.
- Use foreign keys with `ON DELETE` behavior defined.
- Index columns used in filters and RLS (e.g., `user_id`).

Example minimal table:
```sql
create extension if not exists pgcrypto;

create table public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  total numeric(10,2) not null,
  status text not null default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index on public.orders (user_id);
```

---

## 6. Row Level Security (RLS) — rules & examples
Always enable RLS on tables exposed to the client.

Rules:
- Enable RLS for each public table.
- Write `using` policies for `SELECT/UPDATE/DELETE` and `with check` for `INSERT`.
- Keep policies simple and index policy columns.

Example RLS for `orders`:
```sql
alter table public.orders enable row level security;

create policy "users_select_own_orders"
  on public.orders
  for select
  using ( auth.uid() = user_id );

create policy "users_insert_own_orders"
  on public.orders
  for insert
  with check ( auth.uid() = user_id );

create policy "users_update_own_orders"
  on public.orders
  for update
  using ( auth.uid() = user_id );
```

Testing tip: Create simple test users and verify that queries with different JWTs return correct rows.

---

## 7. Authentication & profiles pattern
Use Supabase Auth (email, OAuth, magic links). Keep user profile data in a separate `profiles` table.

Profiles pattern:
```sql
create table public.profiles (
  id uuid primary key,
  full_name text,
  avatar_url text,
  created_at timestamptz default now()
);

-- create a trigger (or an Edge Function hook) to insert a profile when auth.users is created
```
Rule: Do not add application profile fields inside `auth.users`; instead mirror necessary data into `public.profiles`.

---

## 8. Edge Function rules, templates & examples
Rules:
- Single responsibility per function.
- Validate inputs.
- Verify auth (check `Authorization` header JWT or use Supabase helper).
- Use the service role key for DB writes that require elevated privileges (but check carefully).
- Return consistent JSON responses.
- Keep functions small and idempotent when possible.

Minimal Edge Function (TypeScript / Deno) template:
```ts
import { serve } from "https://deno.land/std@0.181.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js";
import { z } from "npm:zod";

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const CreateOrderSchema = z.object({
  user_id: z.string().uuid(),
  total: z.number().positive()
});

serve(async (req) => {
  try {
    const body = await req.json();
    const parsed = CreateOrderSchema.parse(body);

    // simple auth check — optional if using RLS and service role carefully
    const authHeader = req.headers.get('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { status: 401 });
    }

    const { data, error } = await supabase
      .from('orders')
      .insert([{ user_id: parsed.user_id, total: parsed.total }])
      .select();

    if (error) throw error;

    return new Response(JSON.stringify({ success: true, data }), { status: 201 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ success: false, error: err?.message || 'Server error' }), { status: 500 });
  }
});
```

Notes:
- Replace the small auth check with proper JWT verification if you need to map `auth.uid()`.
- Use `EdgeRuntime.waitUntil()` pattern if you need to run background tasks (non-blocking). Keep background tasks idempotent.

---

## 9. API conventions and response format
Always return JSON with a consistent envelope.

Standard response shape:
```json
{ "success": true, "data": {...} }
{ "success": false, "error": { "code": "INVALID_INPUT", "message": "Email required" } }
```
Use HTTP status codes properly:
- `200` OK
- `201` Created
- `202` Accepted (if processing background work)
- `400` Bad Request
- `401` Unauthorized
- `403` Forbidden
- `404` Not Found
- `500` Server Error

---

## 10. Validation & error handling patterns
Rules:
- Validate all incoming request payloads.
- Return 400 for invalid input with a structured error.
- Always catch unexpected errors and return 500 with a safe message.

Use `zod` (or similar) to enforce schemas. Make error messages consistent and non-sensitive (never leak secrets).

---

## 11. Query & performance tips
- Avoid `SELECT *` — select only required columns.
- Add indexes on `user_id`, `email`, and columns used in WHERE/JOIN.
- Use pagination for list endpoints (`limit` + `offset` or cursor-based).
- Prefer Postgres functions (RPC) for heavy aggregations.
- Test slow queries with `EXPLAIN ANALYZE` and add indexes if needed.

---

## 12. Logging & observability
- Log errors and important events in Edge Functions (via `console.error` / `console.log`).
- Avoid logging secrets or PII.
- Keep logs terse and actionable (include request id, user id where possible).

---

## 13. Common mistakes to avoid
- **Do not** expose `SUPABASE_SERVICE_ROLE_KEY` to the client.
- **Do not** put business logic in Lovable frontend code.
- **Do not** skip input validation.
- **Do not** leave RLS disabled on public tables.
- **Do not** rely solely on client‑side filtering for security.

---

## 14. Copy‑paste templates
### SQL — create profiles + trigger (simple)
```sql
create table public.profiles (
  id uuid primary key,
  full_name text,
  avatar_url text,
  created_at timestamptz default now()
);

-- Optional example trigger to automatically insert profile when auth.users row is created
create or replace function public.handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger user_created after insert on auth.users for each row execute procedure public.handle_new_user();
```

### Edge Function — create order (copy ready)
(see section 8 above — full TypeScript code is provided there for easy copy/paste)

### Zod validation example
```ts
import { z } from 'npm:zod';

const CreateOrderSchema = z.object({
  user_id: z.string().uuid(),
  total: z.number().positive()
});

// usage: const parsed = CreateOrderSchema.parse(body);
```

---

## 15. Minimal checklist for production readiness (no CI/CD)
- [ ] All tables have RLS enabled and tested.
- [ ] Inputs validated in every Edge Function.
- [ ] Service role key stored only in server/secret storage.
- [ ] Edge Functions are single-responsibility and small.
- [ ] Queries only select needed columns and use pagination.
- [ ] Indexes exist for commonly filtered columns (user_id, email).
- [ ] Errors are standardized and logged.
- [ ] Profiles table exists and is populated on signup.
- [ ] Lovable-generated frontend calls Edge Functions, not direct service_role DB writes.

---

## Final notes for Lovable prompts
When instructing Lovable to generate code for this project, include these explicit rules in the prompt (copyable):
```
- Do not write business logic in the frontend; create Edge Functions for all sensitive logic.
- Use UUID primary keys and add created_at/updated_at timestamps to tables.
- Enable RLS on every exposed table and write policies so users only access their own rows.
- Never expose SUPABASE_SERVICE_ROLE_KEY in client code or prompts.
- Validate inputs server-side using Zod (or similar) and return structured JSON responses.
- Keep each Edge Function single-purpose and idempotent where possible.
```

---

If you want, I can now convert this into a compact `Lovable Skill` (single prompt file) that you can paste into Lovable's knowledge/skill file so Lovable will always follow these rules when generating code. Would you like that next?

