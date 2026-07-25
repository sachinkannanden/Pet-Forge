# PetForge — Supabase Schema

## 1. Table: `pet_specs`

Stores every generated Pet Spec so users can revisit/re-download, and so you can see usage patterns.

```sql
create table pet_specs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) null,  -- null if anonymous generation allowed
  species text not null,                         -- e.g. 'cat'
  palette text not null,                          -- e.g. 'orange'
  traits text[] not null default '{}',            -- e.g. ['sleepy','curious']
  accessory text null,                            -- e.g. 'bow' or null
  spec_json jsonb not null,                       -- full structured spec, see animation spec doc
  download_url text null,                         -- signed URL or storage path to the generated zip
  created_at timestamptz not null default now()
);

-- Index for "my pets" queries
create index idx_pet_specs_user_id on pet_specs(user_id);
```

### Row Level Security

```sql
alter table pet_specs enable row level security;

-- Anonymous or authenticated users can insert their own spec
create policy "Anyone can insert a pet spec"
  on pet_specs for insert
  with check (true);

-- Users can only read their own specs (skip this policy entirely for MVP if you allow anonymous-only, no accounts)
create policy "Users can view their own pet specs"
  on pet_specs for select
  using (auth.uid() = user_id);
```

If you skip auth for MVP: drop the `user_id` foreign key requirement, make the select policy `using (true)` temporarily, and store a `session_token` (random UUID stored in browser localStorage-equivalent... actually just cookies) instead, so a user can still find their own past pets without logging in. Recommendation: skip this complexity for MVP — generation + immediate download is enough; "my pets" history is a fast-follow.

## 2. Storage buckets

| Bucket | Access | Populated by | Purpose |
|---|---|---|---|
| `pet-parts` | private, read via service role only | You, manually, at build time | Master rigged part library (bodies, ears, tails, eyes, accessories per species) |
| `pet-shell-template` | private, read via service role only | You, manually, whenever you update the Electron shell | The versioned, pre-built Electron shell zip that gets copied and stuffed with assets per request |
| `generated-pets` | private, served via signed URL with short expiry (e.g. 1 hour) | The `/api/generate-pet` function | Final downloadable zips |

## 3. What Google AI Studio should generate vs. what you set up manually

- **Table + RLS**: fine for Google AI Studio to generate/apply via its Supabase integration.
- **`pet-parts` and `pet-shell-template` buckets**: set these up and populate them yourself (or via a one-off script) — these are your actual product assets, not something an AI builder should be inventing.
- **`generated-pets` bucket**: the bucket itself can be created via the AI builder; writes to it only ever happen from your hand-written compositing function using the service role key.
