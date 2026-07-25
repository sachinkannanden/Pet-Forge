# PetForge — Build Review: Gap Analysis (v1 → v2)

Reviewed artifact: `petforge.zip` (Google AI Studio output, app id `b02fa3f1-3ad8-48a6-854f-6724eb5522a9`)

This document is the reference for exactly what's right, what's broken, and what's still missing. The reform prompt (doc 08) tells Google AI Studio to fix only the items below — it should not be given free rein to "improve" things outside this list.

## 1. Correctly implemented (do not ask AI Studio to touch these)

| Area | File(s) | Verdict |
|---|---|---|
| Generator form (species/palette/traits max-2/accessory) | `src/components/GeneratorForm.tsx` | Matches spec exactly, including the 2-trait cap and error messaging |
| Trait → animation weight logic | `src/lib/mockData.ts` (`calculateAnimationConfig`) | Correctly implements sleepy/playful/curious/grumpy weight multipliers as specced |
| Pet Spec / Animation Config types | `src/types.ts` | Matches the animation spec schema doc field-for-field |
| API stub discipline | `server.ts` (`/api/generate-pet`) | Correctly left as a stub with a clear TODO block — did not attempt to invent compositing logic |
| Supabase SQL + RLS authoring | `src/lib/mockData.ts` (`SQL_SCHEMA_STRING`), `SupabaseSetupModal.tsx` | Table/index/RLS statements present, with a self-serve copy-to-clipboard UI — good addition beyond spec |
| Visual design / UX polish | All components | Consistent, no complaints |

## 2. Bugs to fix (real defects, not missing features)

### 2.1 Supabase insert from the server silently fails — HIGH PRIORITY
- **File**: `server.ts`, lines ~52 and ~69-79
- **Problem**: `specId` is generated as `` `spec_${Date.now()}_${Math.random().toString(36).substring(2,7)}` `` — a plain string, not a UUID. It's then inserted as the `id` column, which is typed `uuid` in the schema (`src/lib/mockData.ts`, `SQL_SCHEMA_STRING`). Postgres rejects non-UUID strings for a `uuid` column. The error is caught and only logged as a console warning, so the app appears to work while every server-side insert actually fails.
- **Fix direction**: Generate `specId` with `crypto.randomUUID()` (Node has this built in) so it's a valid UUID, matching what the client already does correctly in `src/lib/supabase.ts`.

### 2.2 Duplicate insert paths for the same generation
- **Files**: `server.ts` (uses service role key) and `src/lib/supabase.ts` → `insertPetSpec` (uses anon key, called from `App.tsx`'s `handlePetGenerated`)
- **Problem**: Both write to `pet_specs` for a single "Generate My Pet" action. This is redundant, and it's part of why bug 2.1 went unnoticed — the client-side insert (with a real UUID) was quietly succeeding and masking the server-side failure.
- **Fix direction**: Pick one write path. Recommended: server-side only (inside `/api/generate-pet`, using the service role key), since that's where the real compositing result will eventually be known (final download URL, actual file size, etc.). Remove the client-side `insertPetSpec` call from `App.tsx`, or repurpose `insertPetSpec` as a pure local-storage-only cache (no Supabase write) so there's exactly one source of truth for the database row and one for the offline/local fallback.

### 2.3 RLS select policy leaks all anonymous pets to all visitors
- **File**: `src/lib/mockData.ts`, `SQL_SCHEMA_STRING` — the select policy `using (auth.uid() = user_id or user_id is null)`
- **Problem**: Every anonymous-generated row has `user_id = null`. This policy makes `user_id is null` true for every such row, for every visitor — so `fetchUserPetSpecs()` returns every anonymous user's pets to every anonymous user. "My Pets" is a global feed, not a private list, whenever Supabase is connected.
- **Fix direction (MVP-appropriate, pick one)**:
  - (a) Simplest: drop the permissive `or user_id is null` clause entirely, and keep "My Pets" as local-storage-only for anonymous users (no Supabase select at all without auth) — matches what the original roadmap doc suggested for MVP.
  - (b) If a shared/global gallery of generated pets is actually a feature you want (could be a fun social hook — "see what others are forging"), keep the policy but make that intent explicit in the UI copy so it isn't presented as a private list.

### 2.4 Client/browser env vars won't actually populate
- **Files**: `.env.example`, `src/lib/supabase.ts` (lines 4-5)
- **Problem**: Vite only exposes environment variables prefixed `VITE_` to `import.meta.env` in browser code. `.env.example` lists `NEXT_PUBLIC_SUPABASE_URL` first (a Next.js convention that does nothing in Vite), and the client code checks for it as a fallback. A user who only sets `NEXT_PUBLIC_SUPABASE_URL` (as the example file suggests) will see "Supabase Config Pending" forever, with no error explaining why.
- **Fix direction**: Standardize the client-facing env vars as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` only. Server-side (`server.ts`) can keep reading multiple names since Node doesn't have Vite's prefix restriction, but the `.env.example` file and any docs should lead with the `VITE_` names as primary.

### 2.5 Dead/invalid code
- **File**: `src/components/PetCanvasPreview.tsx`, ~line 256
- **Problem**: `ctx.polygon?.([...])` — `CanvasRenderingContext2D.polygon` does not exist. The optional chaining makes this a silent no-op, so it's not currently breaking anything, but it's confusing dead code sitting next to the real (working) mouth-drawing lines directly below it.
- **Fix direction**: Delete the `ctx.polygon?.(...)` call; keep the working `moveTo/lineTo/lineTo/fill` mouth code that follows it.

### 2.6 Leftover Gemini scaffold cruft
- **Files**: `package.json` (`@google/genai` dependency), `metadata.json` (`majorCapabilities: ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]`), `README.md` (instructs setting a `GEMINI_API_KEY`)
- **Problem**: Nothing in the actual application code imports or calls the Gemini API. This is unused default scaffolding from the AI Studio app template. It misleads anyone opening the project into thinking a Gemini key is required to run PetForge.
- **Fix direction**: Remove the `@google/genai` dependency, the Gemini capability flag in `metadata.json`, and the `GEMINI_API_KEY` step from the README — unless/until the optional Phase-2 "premium AI variant" is actually being built, at which point it can be reintroduced deliberately.

### 2.7 Misleading download button copy
- **File**: `src/components/ResultCard.tsx`, `handleDownloadPackage` (~line 27) and surrounding button copy
- **Problem**: The button is labeled "Download Desktop Package" / "ZIP Archive," but currently downloads a `.txt` file containing the spec and instructions — there's no real zip, sprite sheet, or Electron shell yet (correctly so, since the compositing engine doesn't exist yet). This is fine as a stub internally, but the UI over-promises what the user is getting.
- **Fix direction**: Until the real compositing engine exists, relabel this clearly, e.g. "Download Spec Preview (.txt)" with a small note: "Full desktop package coming once the packaging engine is connected." Swap the copy back once the real engine (doc 07, Phase 3) is live.

### 2.8 Generic page title
- **File**: `index.html`, line 6 — `<title>My Google AI Studio App</title>`
- **Fix direction**: Change to `<title>PetForge — Desktop Companion Generator</title>`.

## 3. Confirmed missing (expected — not a defect, just not started)

| Phase | Status | Evidence |
|---|---|---|
| Phase 0 — rigged sprite art | Not started | `assets/` folder is empty except an AI-Studio internal `.gitignore` placeholder. `PetCanvasPreview.tsx` draws a live vector approximation via Canvas 2D API for UI preview purposes only — it is not exportable art and cannot be reused as the sprite-sheet PNG the Electron shell needs. |
| Phase 1 — Electron shell | Not started | No `electron` dependency anywhere in `package.json`/`bun.lock`; no shell code. |
| Phase 3 — real compositing engine | Not started (correctly stubbed) | `server.ts` has the TODO block; no `sharp`, `node-canvas`, or `archiver` dependencies present. |

## 4. Architecture correction (discovered from the actual generated code)

The original technical architecture doc assumed a Next.js app deployed on Vercel, with the compositing engine as a Vercel serverless function. **The app Google AI Studio actually generated is a Vite + Express server** (`server.ts`, `app.listen(PORT, ...)`), architected for a persistent Node process — evidenced by the README referencing a Cloud Run service URL and `APP_URL` env var, which is AI Studio's own default deploy target (Google Cloud Run), not Vercel.

This is good news, not bad news: **Cloud Run runs a full container**, so unlike Vercel's function limits or Supabase Edge Functions' Deno runtime, it has no problem running native image libraries like `sharp` and packaging libraries like `archiver` for as long as compositing takes. Recommendation: **stop trying to force this onto Vercel/Next.js. Build the real compositing engine directly inside this existing Express server** (a new route alongside `/api/generate-pet`, or replacing its stub), and deploy the whole thing to Cloud Run (or keep it on AI Studio's own hosting, which already targets Cloud Run automatically).

See doc 07 (updated architecture) for the corrected diagram.
