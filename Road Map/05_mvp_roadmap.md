# PetForge — MVP Roadmap

## Phase 0 — Art foundation (do this first, before any code)
- Hand-produce (or commission) one fully rigged cat: base body in one palette, plus the animations listed in the schema doc (idle, walk, sit, sleep, stretch, poke_reaction).
- Confirm the sprite sheet frame layout works before writing the compositor — this is the highest-risk, least-code part of the whole project. Do not let code work get ahead of this.

## Phase 1 — Electron shell (build once, reused forever)
- Transparent, frameless, always-on-top window (Windows + Mac).
- Loads a local `sprite-sheet.png` + `animation-config.json` from its own `/assets` folder.
- Idle state machine reading `idleBehavior` weights.
- Click → reaction animation → return to idle.
- Drag → move window.
- Package this shell as a template zip, store it in Supabase Storage (`pet-shell-template` bucket).
- Test on both target OSes before moving on — click-through/always-on-top behavior is OS-specific and easy to get subtly wrong.

## Phase 2 — Web app (via Google AI Studio)
- Landing page.
- Generator form (species locked to "cat" for now, palette + trait + accessory selectors).
- Result screen with preview + download button.
- Supabase table write on generation (`pet_specs`).
- Have Google AI Studio stub `/api/generate-pet` — do not let it implement the compositor.

## Phase 3 — Compositing engine (hand-written by you, deployed as Vercel function)
- Receives Pet Spec.
- Loads base cat asset + applies palette recolor (programmatic hue-shift, not a new asset per color).
- Layers accessory overlay if present.
- Adjusts `idleBehavior` weights based on traits.
- Writes `sprite-sheet.png` + `animation-config.json` into a copy of the shell template.
- Zips, uploads to `generated-pets` bucket, returns signed URL.

## Phase 4 — Integration + end-to-end test
- Full flow: form → generate → download → unzip → run → verify idle behavior + click reaction on both Windows and Mac.
- This is your MVP "done" line. Everything below is fast-follow.

## Fast-follows (explicitly not MVP)
- Free-text NLP prompt parsing (replace dropdowns).
- Additional species (dog, robot, slime, bird).
- Auth + "my pets" history page.
- Opt-in premium AI-image-generated variant.
- Auto-updater for downloaded pets.
- Linux build.
