# PetForge — Technical Architecture

## 1. Stack overview

| Layer | Tool | Why |
|---|---|---|
| App generation | Google AI Studio (vibe coding / build) | Free, generous limits, native Supabase wiring, generates standard React/Next.js code you own |
| Frontend hosting | Vercel | Free tier, instant deploys, native Next.js support |
| Backend DB/Auth/Storage | Supabase | Postgres, RLS, Auth, Storage — all free tier, open source, no lock-in |
| Compositing engine | Hand-written Node.js, deployed as a Vercel Serverless Function | Needs native image libraries (`node-canvas`/`sharp`) + zip packaging (`archiver`) — must run on a real Node runtime, not Deno/edge |
| Desktop runtime | Pre-built Electron shell (built once, versioned, stored as a template in Supabase Storage) | Same shell reused for every generated pet; only assets/config differ per user |

## 2. Why the compositing engine is separate from the AI-Studio-generated app

Google AI Studio (and Lovable/Bolt, if you ever switch) are excellent at generating:
- The prompt/species/palette/trait selection UI
- Supabase auth (if you add accounts)
- Supabase table writes/reads (saving a Pet Spec, tracking downloads)
- Calling an API route

They are **not** reliable for hand-rigging a sprite compositor with native image libraries — that's bespoke logic specific to your product. So the architecture deliberately splits:

- **AI-Studio-generated app** = everything users see and interact with, plus simple Supabase reads/writes.
- **One custom API route** (`/api/generate-pet`) = the actual product engine. You (or I, directly in code) write this by hand. It's a normal Vercel serverless function that:
  1. Receives the Pet Spec (JSON) from the frontend.
  2. Loads the matching part assets from Supabase Storage (or a bundled asset folder).
  3. Composites the sprite sheet server-side.
  4. Loads the pre-built Electron shell template.
  5. Injects the sprite sheet + animation config JSON into a copy of the shell.
  6. Zips it with `archiver`.
  7. Uploads the zip to Supabase Storage and returns a signed download URL.

Tell Google AI Studio explicitly: *"leave `/api/generate-pet` as a stub that returns a placeholder — I will implement it myself."* This avoids it trying (and likely failing) to reinvent Node-canvas logic.

## 3. Data flow (end to end)

1. User visits the PetForge web app (Vercel-hosted, AI-Studio-generated).
2. User fills the guided form: species → palette → traits → accessory.
3. Frontend calls `/api/generate-pet` with the Pet Spec JSON.
4. The hand-written function does the compositing + packaging (see above) and returns `{ downloadUrl, specId }`.
5. Frontend writes a row to Supabase `pet_specs` table (spec, timestamp, download count) — this part *can* be AI-Studio-generated, it's a standard insert.
6. User clicks "Download," gets the zip from the signed Supabase Storage URL.
7. User unzips, runs the Electron shell, pet appears on desktop.

## 4. Supabase responsibilities (what to ask Google AI Studio to wire up)
- **Auth**: optional for MVP. If included, simple email/magic-link auth so users can see their past generated pets.
- **Postgres table** `pet_specs`: stores every generated spec (see schema doc).
- **Storage buckets**:
  - `pet-parts` — your master library of rigged part images (read-only from the app's perspective, populated by you directly, not by users).
  - `pet-shell-template` — the versioned, pre-built Electron shell zip (also populated by you).
  - `generated-pets` — the output zips served to users (written by the compositing function, read via signed URL).
- **Row Level Security**: `pet_specs` — users can read only their own rows if auth is enabled; anonymous inserts allowed if you're not gating behind login for MVP.

## 5. Frontend responsibilities (what Google AI Studio should generate)
- Landing page explaining the product.
- Generator form: species selector, palette picker (swatches), trait multi-select (max 2), accessory selector (optional).
- "Generate" button → calls `/api/generate-pet`, shows a loading state (compositing takes a few seconds).
- Result screen: preview image of the composited sprite (idle frame) + Download button.
- (Optional, if auth included) "My Pets" page listing previously generated specs with re-download links.

## 6. Electron shell responsibilities (built once by you, not per-request)
- Transparent, frameless, always-on-top window.
- Loads `sprite-sheet.png` + `animation-config.json` from its own bundled `/assets` folder (these are swapped in at packaging time, the shell code itself never changes).
- State machine: idle loop (weighted random among idle/walk/sit/sleep/stretch) driven by `animation-config.json`.
- Click listener → play reaction clip → return to idle.
- Drag listener → move window, no animation change.
- Toggle for click-through mode (so the pet doesn't block clicks on windows behind it when idle).

## 7. Deployment shape
- Vercel project: Next.js app + `/api/generate-pet` function, connected to your GitHub repo.
- Supabase project: one project, three storage buckets, one table, RLS policies.
- Environment variables (Supabase URL, anon key, service role key for the compositing function) set in Vercel project settings — never hardcoded, never exposed to the client except the anon key.

## 8. Known technical risks to flag to Google AI Studio up front
- Do not let it write the compositing logic — stub it.
- Do not let it use the Supabase **service role key** on the client — service role key is server-only, used inside `/api/generate-pet` only.
- Vercel serverless functions have a request duration limit on the free tier (10s on Hobby plan as of early 2026 — verify current limits before building, they change) — compositing + zipping must fit comfortably inside that, which is why the asset library approach (not live AI image generation) matters.
