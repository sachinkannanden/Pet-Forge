# PetForge — Product Requirements Document (PRD)

## 1. One-line pitch
A web app where a user describes a desktop companion in plain English and downloads a ready-to-run package (Windows/Mac) that lives on their screen, idles on its own, and reacts when clicked — generated in seconds, with no third-party AI image calls in the core pipeline.

## 2. Problem
Desktop pets/companions (Neko, Shimeji, etc.) are a real trend, but getting one currently means: find a GitHub repo, know how to run Node/Python, edit config files by hand, hope the assets look decent. There's no "describe it, get a working app" experience.

## 3. Target user
- Developers/streamers who want a personalized companion on their screen (this is the seed audience — dev culture is where this trend lives).
- Non-technical desktop customizers (broader audience once the product matures).

## 4. Core user flow (MVP)
1. User lands on web app, types a description ("a lazy orange cat that stretches and naps") or picks from guided dropdowns (species / palette / traits / accessory).
2. Backend parses this into a structured **Pet Spec** (JSON).
3. Backend composites a sprite sheet from a pre-built, rigged part library matching that spec — no external AI call.
4. Backend packages: sprite sheet + animation config + the generic Electron runtime shell → zip.
5. User downloads the zip, unzips, runs the app (or runs an installer). Pet appears on screen immediately.
6. Pet idles automatically (walk/sit/sleep/stretch, weighted random) and reacts to clicks/drags.

## 5. In scope for MVP
- **One species fully rigged**: cat (chosen as the flagship — highest cultural recognition for "desktop pet").
- Parametric compositor: palette, 2-3 traits (sleepy / playful / grumpy), 0-1 accessories.
- Idle state machine with 4-5 animations + 1-2 click reactions + drag-to-move.
- Electron runtime shell (transparent, always-on-top, click-through toggle).
- Windows + Mac builds.
- Web generator: form-based prompt (dropdowns first; free-text NLP parsing as a fast-follow, not blocking MVP).
- Firebase backend: Auth (optional for MVP — can allow anonymous generation), Firestore (spec storage), Cloud Functions (compositing + packaging), Cloud Storage (serving zips), Hosting (the web app).

## 6. Explicitly out of scope for MVP (fast-follows)
- Free-text NLP prompt parsing (start with structured dropdowns; add NLP once part library is proven).
- Multiple species (dog, robot, slime, bird) — add after cat pipeline is validated.
- "Premium AI image variant" (opt-in third-party image-gen call for fully custom look) — explicitly deferred; adds cost, latency, and breaks the rigging model.
- Linux build.
- Auto-updates for downloaded pets.
- Marketplace/sharing of custom pets between users.
- Mobile.

## 7. Success metrics (MVP)
- Time from "user lands on page" to "pet running on their desktop" under 2 minutes.
- Generated package runs with zero manual configuration (unzip → double-click → works).
- Compositing + packaging completes server-side in under 10 seconds per request.
- Zero third-party AI API calls in the default (free) generation path.

## 8. Key risks
- **Asset production is the real bottleneck**, not the code. Rigging one species (~15-20 modular parts × several animation frames each) is a real art/animation task — budget for this explicitly, it is not "just write code."
- Electron package size (~150-250MB per download) — mitigate later with a shared-runtime installer model if it becomes a problem.
- Click-through / always-on-top behavior differs across OS — must be tested on both targets before calling MVP done.

## 9. Non-goals
This is not trying to compete with full AI image generation products. The value proposition is speed, zero-setup, and animation-readiness — not maximal visual customization.
