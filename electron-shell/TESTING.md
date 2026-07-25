# Verifying PetForge Companion on your machine

This was built and tested in a Linux sandbox (no real Windows/Mac available), so
some of the behavior below has not been confirmed on real hardware yet. Status
after the latest round of changes (pixel-art outline, roaming, hover reactions):

- **Roaming (item 7)**: rigorously verified — tracked the actual OS window
  position over time in a headless test and confirmed it moves at the expected
  speed and correctly bounces off the screen edge. This one I'm confident in.
- **Hover reaction (item 8)**: the code is standard, well-established DOM event
  handling and reuses the same reaction pipeline that roaming already proved
  works — but I could not get synthetic mouse input to register at all in my
  sandbox (even clicks didn't fire, with or without a window manager running),
  so live cursor interaction is unverified. This is the one most worth reporting
  back on if it doesn't work.
- **Transparency / always-on-top / click-through / drag** — these were confirmed
  working on your actual Windows machine in an earlier round, so should still
  hold; re-check only if something regressed.

## Setup

```
npm install
npm start
```

A cat should appear near the bottom-right of your screen within a couple seconds.

## Checklist

1. **Transparency** — Is the area around the cat actually see-through (you can see
   your desktop/wallpaper through it), or is it a solid box?
   - If solid: on Windows, this can happen if `resizable` gets set to `true`
     anywhere (Electron docs: transparent windows can stop working if resizable) —
     it's `false` in `main.js`, so if you see a box, that's the first thing to check.

2. **Always-on-top** — Open a couple of other windows and maximize one. Does the
   cat stay visible on top of everything, including a maximized app?
   - This uses `setAlwaysOnTop(true, 'screen-saver')`, which per Electron's docs is
     the level that stays above the taskbar/Dock — but confirm it actually holds
     over *your* apps, since some apps (games, other always-on-top utilities) fight
     for the same layer.

3. **Click-through toggle** — Right-click the tray icon (bottom-right on Windows,
   top menu bar on Mac) → "Enable Click-Through". Click where the cat is standing —
   does the click now pass through to whatever's behind it? Toggle it back off and
   confirm clicking the cat pokes it again instead.

4. **Drag** — Click and drag the cat. Does the whole window move with your cursor
   smoothly? (This uses `-webkit-app-region: drag` on the whole window, not custom
   IPC math — should feel native.)

5. **Click = poke** — A plain click (no drag) should trigger the poke animation and
   then settle back to idle. If dragging accidentally triggers a poke, or clicking
   accidentally starts a drag, that's a real bug worth reporting back — that
   drag/click disambiguation is the part I'm least able to verify without a real
   trackpad/mouse.

6. **Idle cycle** — Leave it alone for 30–60 seconds. It should occasionally
   transition between idle/sit/sleep/stretch/walk on its own (weighted by the
   traits you picked when generating it).

7. **Roaming** — When it enters the walk animation, does the window actually move
   across the screen (not just animate in place)? It should pick a direction,
   walk for several seconds, and bounce off the screen edge instead of getting
   stuck against it or walking off-screen.

8. **Hover reaction** — Without clicking, just move your cursor onto the cat.
   It should react (same animation as a click) the moment the cursor touches it,
   then settle back to idle — this should also work while click-through is
   enabled, since that mode still forwards mouse-move to the pet even though
   clicks pass through.

9. **Roam + manual drag together** — Try grabbing and dragging the cat while it's
   mid-walk. It shouldn't fight you or stutter — dragging should pause the
   autonomous roaming until you let go.

## If something's broken

The three places most likely to need a platform-specific tweak, in order of
likelihood:

- `hasShadow: false` / `transparent: true` interaction on macOS — Electron has a
  history of window-shadow artifacts on transparent macOS windows. If you see a
  faint box outline, try `mainWindow.invalidateShadow()` after the window loads.
- Windows DPI scaling — if the window renders at the wrong physical size on a
  high-DPI display, that's a scale-factor issue, not a sprite issue.
- Multi-monitor primary-display assumptions — `main.js` positions the window using
  `screen.getPrimaryDisplay()`. If you're on a multi-monitor setup and the window
  appears off-screen, that's why.

None of these are hypothetical "might be fine" — they're documented Electron
behaviors I found in current sources but couldn't reproduce or fix blind, since
they only show up on real Windows/macOS window compositing.
