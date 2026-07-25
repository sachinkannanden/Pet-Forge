# PetForge — Google AI Studio Reform Prompt (v1 → v2)

Paste this into your existing PetForge app's chat in Google AI Studio. It fixes ONLY the defects found in review — nothing else.

---

Fix the following 8 specific issues in this project. Do NOT redesign the UI, do NOT restructure the project, do NOT touch the generator form, the trait-weighting logic in `calculateAnimationConfig`, the canvas preview drawing logic (except issue 5), or the visual design. Only make the changes listed below.

**1. Fix invalid UUID inserts in `server.ts`:**
In `/api/generate-pet`, `specId` is currently built as `spec_${Date.now()}_...` — a plain string. The `pet_specs.id` column is type `uuid`, so every server-side insert fails silently. Change specId generation to `crypto.randomUUID()` (built into Node, no import needed in modern Node — otherwise `import { randomUUID } from 'crypto'`).

**2. Remove the duplicate insert path:**
Currently BOTH `server.ts` and the client (`insertPetSpec` in `src/lib/supabase.ts`, called from `App.tsx`'s `handlePetGenerated`) insert into `pet_specs` for one generation. Keep ONLY the server-side insert in `/api/generate-pet`. In `App.tsx`, remove the Supabase write: change `handlePetGenerated` to only save the record to localStorage (keep using `saveLocalPet`) and update local state. Modify `insertPetSpec` to become a localStorage-only function (rename it `saveLocalPetRecord` if you like) with no Supabase call.

**3. Fix the RLS data leak in the SQL script:**
In `SQL_SCHEMA_STRING` in `src/lib/mockData.ts`, the select policy is `using (auth.uid() = user_id or user_id is null)` — this lets every visitor read every anonymous user's pets. Change it to `using (auth.uid() = user_id)` only. The "My Pets" list for anonymous users comes from localStorage (per issue 2), so also update `fetchUserPetSpecs` in `src/lib/supabase.ts` to skip the Supabase select entirely when there is no authenticated user, returning only local pets.

**4. Fix env var names for Vite:**
Vite only exposes `VITE_`-prefixed vars to browser code. In `.env.example`, make `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` the primary documented client vars (keep `SUPABASE_SERVICE_ROLE_KEY` as server-only). In `src/lib/supabase.ts`, read `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` only — remove the `NEXT_PUBLIC_*` fallbacks from client code. `server.ts` may keep reading multiple names. Also update the text in `SupabaseSetupModal.tsx` that tells users to set `NEXT_PUBLIC_*` vars — it should say `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

**5. Delete dead code in `PetCanvasPreview.tsx`:**
Remove the `ctx.polygon?.([...])` call (~line 256) — `polygon` is not a real Canvas API method. Keep the working `moveTo/lineTo/lineTo/fill` mouth-drawing lines directly below it. Change nothing else in this file.

**6. Remove unused Gemini scaffolding:**
Nothing in this app calls Gemini. Remove `@google/genai` from `package.json`, remove `"MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"` from `metadata.json`, and remove the `GEMINI_API_KEY` setup step from `README.md` and `.env.example`.

**7. Fix misleading download copy in `ResultCard.tsx`:**
The button says "Download Desktop Package" / "ZIP Archive" but downloads a `.txt` spec file. Until the real packaging engine is connected: change the button label to "Download Spec Preview (.txt)", change the "ZIP Archive" badge to "Spec Preview", and add a one-line note under the button: "Full desktop package (Electron shell + sprite sheet) arrives when the packaging engine is connected."

**8. Fix the page title:**
In `index.html`, change `<title>My Google AI Studio App</title>` to `<title>PetForge — Desktop Companion Generator</title>`.

After making these changes, run a TypeScript check (`npm run lint`) and confirm zero errors. List each of the 8 fixes with the file(s) you changed so I can verify.

---
