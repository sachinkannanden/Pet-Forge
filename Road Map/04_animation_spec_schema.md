# PetForge — Pet Spec & Animation Config Schema

This is the contract between the frontend (form → spec), the compositing engine (spec → sprite sheet + config), and the Electron runtime (config → behavior). Every piece of the system reads/writes this shape — keep it stable once implemented.

## 1. Pet Spec (what the frontend sends to `/api/generate-pet`)

```json
{
  "species": "cat",
  "palette": "orange",
  "traits": ["sleepy", "curious"],
  "accessory": "bow"
}
```

- `species`: enum, MVP = `["cat"]` only, expand later.
- `palette`: enum per species, e.g. `["orange", "black", "white", "gray", "calico"]`.
- `traits`: array, max 2 for MVP, drawn from a per-species trait list, e.g. `["sleepy", "curious", "grumpy", "playful"]`. Traits affect which idle animation is weighted more heavily (a "sleepy" cat naps more often than it walks).
- `accessory`: optional single value, e.g. `["none", "bow", "collar", "hat"]`.

## 2. Animation Config (what the compositing engine outputs, and what the Electron shell consumes)

```json
{
  "spriteSheet": "sprite-sheet.png",
  "frameSize": { "width": 64, "height": 64 },
  "animations": {
    "idle": { "row": 0, "frames": 4, "fps": 4, "loop": true },
    "walk": { "row": 1, "frames": 6, "fps": 8, "loop": true },
    "sit":  { "row": 2, "frames": 3, "fps": 3, "loop": false },
    "sleep":{ "row": 3, "frames": 2, "fps": 1, "loop": true },
    "stretch": { "row": 4, "frames": 5, "fps": 6, "loop": false },
    "poke_reaction": { "row": 5, "frames": 4, "fps": 10, "loop": false }
  },
  "idleBehavior": {
    "defaultState": "idle",
    "transitions": [
      { "to": "sit", "weight": 3 },
      { "to": "sleep", "weight": 5 },
      { "to": "stretch", "weight": 2 },
      { "to": "walk", "weight": 3 }
    ],
    "minSecondsBetweenTransitions": 8,
    "maxSecondsBetweenTransitions": 25
  },
  "interactions": {
    "click": { "playAnimation": "poke_reaction", "thenReturnTo": "idle" },
    "hover": { "playAnimation": "poke_reaction", "thenReturnTo": "idle" },
    "drag": { "behavior": "followCursor" }
  }
}
```

Notes:
- `traits` from the Pet Spec adjust the `weight` values in `idleBehavior.transitions` at generation time (e.g. "sleepy" roughly doubles the `sleep` weight; "playful" roughly doubles `walk`/`stretch` weight). This is where personality comes from without needing per-trait unique animations at MVP stage.
- Row-based sprite sheet layout keeps the compositor simple: each animation is a horizontal strip of frames on its own row, same frame size throughout.
- Keep animation *names* stable across all species even as frame counts/art differ — the Electron shell's state machine logic never needs to change per species, only the sheet + config values do.
- `hover` reuses the same clip as `click` (no separate art needed) — the Electron shell triggers it on `mouseenter`, so the pet reacts the moment the cursor touches it, not just on a deliberate click. This relies on `setIgnoreMouseEvents(ignore, { forward: true })` in click-through mode, which forwards mouse-move/enter events to the renderer even while real clicks pass through to whatever's behind the pet.
- The `walk` state now also drives actual on-screen movement (the Electron shell repositions the OS window itself while `walk` is active, picking a random left/right direction per bout and bouncing off screen edges), not just an in-place animation loop. This is shell-side behavior, not part of the Animation Config contract — the config only says how fast/which frames to draw.

## 3. Rigged part library structure (source assets, not user-facing)

For the compositor to assemble a sprite sheet from parts, organize source assets like:

```
/pet-parts/cat/
  /body/orange.png, black.png, white.png, gray.png, calico.png
  /ears/default.png
  /tail/default.png
  /eyes/default_open.png, sleepy_half.png
  /accessories/bow.png, collar.png, hat.png
  /frames/idle_1.png ... idle_4.png   (per-part animation frame offsets, or precomposed if simpler for MVP)
```

For MVP simplicity, it's fine to hand-animate the *whole* cat per palette (not swap individual limb parts frame-by-frame) — i.e., palette recoloring done programmatically (hue-shift on a base grayscale/orange master), traits/accessories layered as overlays. Full skeletal part-swapping animation is a Phase 2 refinement once the one-species pipeline is proven.
