// Drives the sprite-sheet animation state machine described in
// Road Map/04_animation_spec_schema.md, PLUS autonomous roaming and hover
// reactions layered on top (main.js never changes per species/pet — only
// assets/sprite-sheet.png and assets/animation-config.json differ per package).

let config = null;
let spriteImg = new Image();
let currentState = 'idle';
let frameIndex = 0;
let frameTimer = null;
let idleTransitionTimer = null;
let isReacting = false;
let currentReactionThenReturnTo = 'idle';

// Must match DISPLAY_SCALE in main.js — kept as a separate constant here because
// the renderer only knows the frame size from animation-config.json, not main.js's
// window-creation constant.
const DISPLAY_SCALE = 4;

// --- Roaming state ---
const WALK_STEP_PX = 3 * DISPLAY_SCALE; // per walk-animation frame tick
let walkDirection = 1; // 1 = right/facing right, -1 = left
let isMouseDown = false;
let mouseDownSafetyTimer = null;

async function init() {
  config = await window.petforge.getAnimationConfig();
  const spriteUrl = await window.petforge.getSpriteSheetUrl();

  await new Promise((resolve, reject) => {
    spriteImg.onload = resolve;
    spriteImg.onerror = reject;
    spriteImg.src = spriteUrl;
  });

  setupCanvas();
  playAnimation(config.idleBehavior.defaultState);
  scheduleNextIdleTransition();

  const canvas = document.getElementById('pet-canvas');
  canvas.addEventListener('click', handlePoke);
  canvas.addEventListener('mouseenter', handleHoverTouch);

  // Pause programmatic roaming while the user is manually dragging the window
  // (native OS drag via -webkit-app-region: drag) so the two don't fight.
  document.addEventListener('mousedown', () => {
    isMouseDown = true;
    if (mouseDownSafetyTimer) clearTimeout(mouseDownSafetyTimer);
    // Safety net: if mouseup is ever missed (can happen across an OS-level drag
    // on some platforms), don't let roaming stay paused forever.
    mouseDownSafetyTimer = setTimeout(() => { isMouseDown = false; }, 4000);
  });
  document.addEventListener('mouseup', () => {
    isMouseDown = false;
    if (mouseDownSafetyTimer) clearTimeout(mouseDownSafetyTimer);
  });
  window.addEventListener('blur', () => {
    isMouseDown = false;
  });

  if (window.petforge.onWindowMoveResult) {
    window.petforge.onWindowMoveResult(handleWindowMoveResult);
  }
}

function setupCanvas() {
  const canvas = document.getElementById('pet-canvas');
  const { width, height } = config.frameSize;
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = width * DISPLAY_SCALE + 'px';
  canvas.style.height = height * DISPLAY_SCALE + 'px';
}

function draw() {
  const canvas = document.getElementById('pet-canvas');
  const ctx = canvas.getContext('2d');
  const { width, height } = config.frameSize;
  const anim = config.animations[currentState];
  if (!anim) return;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(
    spriteImg,
    frameIndex * width, anim.row * height, width, height,
    0, 0, width, height
  );
}

function applyFacing() {
  // Mirror the sprite to face its direction of travel while walking; otherwise
  // keep it facing forward (the pose it was drawn in).
  const canvas = document.getElementById('pet-canvas');
  canvas.style.transform = (currentState === 'walk' && walkDirection < 0) ? 'scaleX(-1)' : 'scaleX(1)';
}

function playAnimation(stateName) {
  const anim = config.animations[stateName];
  if (!anim) return;

  if (stateName === 'walk' && currentState !== 'walk') {
    // Fresh walk bout — pick a new direction to roam in.
    walkDirection = Math.random() < 0.5 ? -1 : 1;
  }

  if (frameTimer) clearInterval(frameTimer);
  currentState = stateName;
  frameIndex = 0;
  applyFacing();
  draw();

  frameTimer = setInterval(() => {
    frameIndex++;
    if (frameIndex >= anim.frames) {
      if (anim.loop) {
        frameIndex = 0;
      } else {
        frameIndex = anim.frames - 1;
        clearInterval(frameTimer);
        frameTimer = null;
        onAnimationFinished(stateName);
        return;
      }
    }
    if (currentState === 'walk') {
      tickRoam();
    }
    draw();
  }, 1000 / anim.fps);
}

function tickRoam() {
  if (isMouseDown) return; // don't fight a manual drag in progress
  window.petforge.moveWindowBy(WALK_STEP_PX * walkDirection, 0);
}

function handleWindowMoveResult(result) {
  if (currentState !== 'walk') return;
  // Bounced off a screen edge — turn around instead of pushing uselessly against it.
  if ((walkDirection < 0 && result.hitLeft) || (walkDirection > 0 && result.hitRight)) {
    walkDirection *= -1;
    applyFacing();
  }
}

function onAnimationFinished(stateName) {
  if (isReacting) {
    isReacting = false;
    playAnimation(currentReactionThenReturnTo || config.idleBehavior.defaultState);
    scheduleNextIdleTransition();
    return;
  }
  // A non-looping idle-cycle animation (sit/stretch) finished on its own —
  // settle back to the default idle state and resume the weighted-random cycle.
  playAnimation(config.idleBehavior.defaultState);
  scheduleNextIdleTransition();
}

function weightedPick(transitions) {
  const total = transitions.reduce((sum, t) => sum + t.weight, 0);
  let r = Math.random() * total;
  for (const t of transitions) {
    if (r < t.weight) return t.to;
    r -= t.weight;
  }
  return transitions[transitions.length - 1].to;
}

function scheduleNextIdleTransition() {
  if (idleTransitionTimer) clearTimeout(idleTransitionTimer);
  const { minSecondsBetweenTransitions, maxSecondsBetweenTransitions, transitions } = config.idleBehavior;
  const delaySeconds = minSecondsBetweenTransitions +
    Math.random() * (maxSecondsBetweenTransitions - minSecondsBetweenTransitions);

  idleTransitionTimer = setTimeout(() => {
    if (isReacting) return;
    const next = weightedPick(transitions);
    playAnimation(next);
    // Looping states (e.g. walk) don't fire onAnimationFinished, so schedule
    // the next transition directly; non-looping states schedule from there instead.
    if (config.animations[next].loop) {
      scheduleNextIdleTransition();
    }
  }, delaySeconds * 1000);
}

function triggerReaction(interactionKey) {
  if (isReacting) return;
  const interaction = config.interactions && config.interactions[interactionKey];
  if (!interaction) return;
  isReacting = true;
  currentReactionThenReturnTo = interaction.thenReturnTo;
  if (idleTransitionTimer) clearTimeout(idleTransitionTimer);
  playAnimation(interaction.playAnimation);
}

function handlePoke() {
  triggerReaction('click');
}

function handleHoverTouch() {
  // "The cursor touched it" gets a response even without a deliberate click —
  // see the hover interaction in Road Map doc 04.
  triggerReaction('hover');
}

init().catch((err) => {
  console.error('PetForge Companion failed to initialize:', err);
});
