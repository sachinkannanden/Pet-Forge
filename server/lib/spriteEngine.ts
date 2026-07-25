import { createCanvas, CanvasRenderingContext2D } from 'canvas';

export type Palette = 'orange' | 'black' | 'white' | 'gray' | 'calico';
export type Accessory = 'none' | 'bow' | 'collar' | 'hat';
export type Trait = 'sleepy' | 'curious' | 'grumpy' | 'playful';

export type AnimationState = 'idle' | 'walk' | 'sit' | 'sleep' | 'stretch' | 'poke_reaction';

interface PaletteColors {
  bodyColor: string;
  earInnerColor: string;
  eyeColor: string;
  stripeColor: string;
}

const PALETTE_COLORS: Record<Palette, PaletteColors> = {
  orange: { bodyColor: '#f97316', earInnerColor: '#fdba74', eyeColor: '#fbbf24', stripeColor: '#c2410c' },
  black: { bodyColor: '#1f2937', earInnerColor: '#374151', eyeColor: '#38bdf8', stripeColor: '#111827' },
  white: { bodyColor: '#f8fafc', earInnerColor: '#f472b6', eyeColor: '#34d399', stripeColor: '#e2e8f0' },
  gray: { bodyColor: '#64748b', earInnerColor: '#94a3b8', eyeColor: '#a855f7', stripeColor: '#334155' },
  calico: { bodyColor: '#d97706', earInnerColor: '#fde68a', eyeColor: '#22c55e', stripeColor: '#1e293b' },
};

const FRAME_SIZE = 64;
// Render each frame at a small native resolution, then upscale with nearest-neighbor
// (imageSmoothingEnabled = false). This is the standard way to get an actual crisp
// "pixel art" look out of vector shapes instead of a smooth icon shrunk with
// anti-aliasing — same source geometry, very different, more game-like result.
const NATIVE_RES = 32;
const DRAW_SCALE = NATIVE_RES / 200; // original vector geometry was authored in ~200x200 space

interface Pose {
  bodyYOffset: number;
  tailAngle: number;
  eyeClosed: boolean;
  poseKind: 'normal' | 'sit' | 'sleep';
  showZzz: boolean;
  showBolt: boolean;
  /** -1..1 per paw, only meaningful during 'walk' — drives the stepping cycle. */
  frontPawLift: number;
  backPawLift: number;
}

const ANIMATION_ROWS: Record<AnimationState, number> = {
  idle: 0,
  walk: 1,
  sit: 2,
  sleep: 3,
  stretch: 4,
  poke_reaction: 5,
};

const ANIMATION_FRAME_COUNTS: Record<AnimationState, number> = {
  idle: 4,
  walk: 6,
  sit: 3,
  sleep: 2,
  stretch: 5,
  poke_reaction: 4,
};

const SHEET_COLS = Math.max(...Object.values(ANIMATION_FRAME_COUNTS));
const SHEET_ROWS = Object.keys(ANIMATION_ROWS).length;

function poseFor(state: AnimationState, frame: number, frames: number): Pose {
  const t = frames > 1 ? frame / (frames - 1) : 0; // 0..1 progress through the pose
  const base: Pose = {
    bodyYOffset: 0,
    tailAngle: 0,
    eyeClosed: false,
    poseKind: 'normal',
    showZzz: false,
    showBolt: false,
    frontPawLift: 0,
    backPawLift: 0,
  };

  switch (state) {
    case 'idle':
      return {
        ...base,
        bodyYOffset: Math.sin((frame / frames) * Math.PI * 2) * 3,
        tailAngle: Math.sin((frame / frames) * Math.PI * 2 * 0.8) * 0.3,
      };
    case 'walk': {
      const cycle = (frame / frames) * Math.PI * 2;
      return {
        ...base,
        bodyYOffset: Math.abs(Math.sin(cycle * 2)) * -6,
        tailAngle: Math.sin(cycle * 2) * 0.5,
        // Two-beat gait: front/back paws lift out of phase with each other.
        frontPawLift: Math.sin(cycle),
        backPawLift: Math.sin(cycle + Math.PI),
      };
    }
    case 'sit':
      // Settles from a standing pose down into the seated pose over 3 frames.
      return {
        ...base,
        bodyYOffset: -4 * (1 - t),
        tailAngle: 0.1 * t,
        poseKind: 'sit',
      };
    case 'sleep':
      return {
        ...base,
        bodyYOffset: frame === 0 ? 0 : 2,
        tailAngle: 0.1,
        eyeClosed: true,
        poseKind: 'sleep',
        showZzz: true,
      };
    case 'stretch': {
      // Crouch -> full arch -> settle, over 5 frames.
      const stretchCurve = [4, -2, -6, -6, 1];
      return {
        ...base,
        bodyYOffset: stretchCurve[frame] ?? 0,
        tailAngle: -0.5,
      };
    }
    case 'poke_reaction': {
      const jumpCurve = [-4, -14, -10, -2];
      return {
        ...base,
        bodyYOffset: jumpCurve[frame] ?? -4,
        tailAngle: Math.sin(frame * 1.3) * 0.8,
        showBolt: frame < 3,
      };
    }
  }
}

function drawCatFrame(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  accessory: Accessory,
  traits: Trait[],
  pose: Pose
) {
  const { bodyYOffset, tailAngle, eyeClosed, poseKind, showZzz, showBolt, frontPawLift, backPawLift } = pose;
  const colors = PALETTE_COLORS[palette];
  const bodyColor = colors.bodyColor;
  const earInnerColor = colors.earInnerColor;
  const eyeColor = colors.eyeColor;
  const stripeColor = colors.stripeColor;

  ctx.save();
  ctx.scale(DRAW_SCALE, DRAW_SCALE);

  // Shadow
  ctx.beginPath();
  ctx.ellipse(100, 150, 38, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fill();

  // Tail
  ctx.save();
  ctx.translate(130, 120 + bodyYOffset);
  ctx.rotate(tailAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(25, -20, 20, -45);
  ctx.lineWidth = 10;
  ctx.strokeStyle = bodyColor;
  ctx.lineCap = 'round';
  ctx.stroke();
  if (palette === 'calico') {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.stroke();
  } else {
    // Tabby-style tail rings for every other palette.
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.lineTo(14, -6);
    ctx.moveTo(14, -22);
    ctx.lineTo(24, -21);
    ctx.stroke();
  }
  ctx.restore();

  // Body
  ctx.beginPath();
  if (poseKind === 'sleep') {
    ctx.ellipse(100, 125 + bodyYOffset, 36, 26, 0, 0, Math.PI * 2);
  } else if (poseKind === 'sit') {
    ctx.ellipse(100, 120 + bodyYOffset, 30, 32, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(100, 122 + bodyYOffset, 32, 28, 0, 0, Math.PI * 2);
  }
  ctx.fillStyle = bodyColor;
  ctx.fill();

  if (palette === 'calico') {
    ctx.beginPath();
    ctx.arc(85, 115 + bodyYOffset, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(115, 130 + bodyYOffset, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
  } else {
    // Tabby back stripes — the palette copy always promised these, the original
    // renderer never actually drew them.
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    [-14, -2, 10].forEach((dx) => {
      ctx.beginPath();
      ctx.moveTo(100 + dx, 100 + bodyYOffset);
      ctx.quadraticCurveTo(100 + dx + 4, 112 + bodyYOffset, 100 + dx, 124 + bodyYOffset);
      ctx.stroke();
    });
  }

  // Paws (walk cycle lifts them independently; other states keep them planted)
  ctx.fillStyle = bodyColor;
  const frontPawY = 145 + bodyYOffset - Math.max(0, frontPawLift) * 5;
  const backPawY = 145 + bodyYOffset - Math.max(0, backPawLift) * 5;
  ctx.beginPath();
  ctx.arc(82, backPawY, 8, 0, Math.PI * 2);
  ctx.arc(118, frontPawY, 8, 0, Math.PI * 2);
  ctx.fill();

  // Head
  const headY = 88 + bodyYOffset;
  ctx.beginPath();
  ctx.arc(100, headY, 26, 0, Math.PI * 2);
  ctx.fillStyle = bodyColor;
  ctx.fill();

  // Forehead tabby "M" marking
  if (palette !== 'calico') {
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(90, headY - 16);
    ctx.lineTo(96, headY - 8);
    ctx.lineTo(100, headY - 14);
    ctx.lineTo(104, headY - 8);
    ctx.lineTo(110, headY - 16);
    ctx.stroke();
  }

  // Ears
  ctx.beginPath();
  ctx.moveTo(80, headY - 14);
  ctx.lineTo(70, headY - 38);
  ctx.lineTo(90, headY - 22);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(80, headY - 16);
  ctx.lineTo(73, headY - 33);
  ctx.lineTo(87, headY - 21);
  ctx.closePath();
  ctx.fillStyle = earInnerColor;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(120, headY - 14);
  ctx.lineTo(130, headY - 38);
  ctx.lineTo(110, headY - 22);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(120, headY - 16);
  ctx.lineTo(127, headY - 33);
  ctx.lineTo(113, headY - 21);
  ctx.closePath();
  ctx.fillStyle = earInnerColor;
  ctx.fill();

  // Eyes
  if (eyeClosed) {
    ctx.lineWidth = 6;
    ctx.strokeStyle = palette === 'white' ? '#475569' : '#0f172a';
    ctx.beginPath();
    ctx.arc(90, headY - 2, 5, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(110, headY - 2, 5, 0.1, Math.PI - 0.1);
    ctx.stroke();
  } else {
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.ellipse(90, headY - 2, 6, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(110, headY - 2, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    const pupilWidth = traits.includes('playful') ? 3 : traits.includes('grumpy') ? 1.5 : 2.5;
    ctx.beginPath();
    ctx.ellipse(90, headY - 2, pupilWidth, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(110, headY - 2, pupilWidth, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(88, headY - 4, 2, 0, Math.PI * 2);
    ctx.arc(108, headY - 4, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.moveTo(98, headY + 5);
  ctx.lineTo(102, headY + 5);
  ctx.lineTo(100, headY + 8);
  ctx.fill();

  // Whiskers
  ctx.strokeStyle = palette === 'white' ? '#94a3b8' : 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(85, headY + 6);
  ctx.lineTo(65, headY + 3);
  ctx.moveTo(85, headY + 9);
  ctx.lineTo(65, headY + 11);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(115, headY + 6);
  ctx.lineTo(135, headY + 3);
  ctx.moveTo(115, headY + 9);
  ctx.lineTo(135, headY + 11);
  ctx.stroke();

  // Accessories
  if (accessory === 'bow') {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(76, headY - 18, 7, 0, Math.PI * 2);
    ctx.arc(90, headY - 22, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(83, headY - 20, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessory === 'collar') {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(100, headY + 16, 14, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(100, headY + 22, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessory === 'hat') {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(100, headY - 22, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(90, headY - 40, 20, 18);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(90, headY - 26, 20, 4);
  }

  // Effects
  if (showBolt) {
    ctx.font = '20px sans-serif';
    ctx.fillText('⚡', 100, headY - 45);
  } else if (showZzz) {
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('z Z z', 125, headY - 20);
  }

  ctx.restore();
}

/**
 * Draws one animation frame at native low-res, then blits it onto the destination
 * canvas at (destX, destY) scaled up to FRAME_SIZE with nearest-neighbor sampling —
 * the actual technique that produces a crisp "pixel art" look instead of a smooth
 * shrunk icon.
 */
/**
 * Adds a 1px dark outline around the sprite's silhouette: any transparent pixel
 * touching an opaque one gets filled with outlineColor. This is the standard
 * technique that makes small sprites read clearly against arbitrary backgrounds —
 * without it, a mid-tone cat can visually blend into a busy desktop wallpaper.
 */
function addSilhouetteOutline(ctx: CanvasRenderingContext2D, size: number, outlineColor = 'rgba(15, 23, 42, 0.92)') {
  const imgData = ctx.getImageData(0, 0, size, size);
  const src = imgData.data;
  const opaque = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) {
    opaque[i] = src[i * 4 + 3] > 120 ? 1 : 0;
  }

  const outlineCells: Array<[number, number]> = [];
  const neighbors = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
  ];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      if (opaque[idx]) continue;
      for (const [dx, dy] of neighbors) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < size && ny >= 0 && ny < size && opaque[ny * size + nx]) {
          outlineCells.push([x, y]);
          break;
        }
      }
    }
  }

  ctx.save();
  ctx.fillStyle = outlineColor;
  for (const [x, y] of outlineCells) {
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.restore();
}

function renderPixelFrame(
  destCtx: CanvasRenderingContext2D,
  destX: number,
  destY: number,
  palette: Palette,
  accessory: Accessory,
  traits: Trait[],
  pose: Pose
) {
  const small = createCanvas(NATIVE_RES, NATIVE_RES);
  const smallCtx = small.getContext('2d');
  smallCtx.imageSmoothingEnabled = false;
  drawCatFrame(smallCtx, palette, accessory, traits, pose);
  addSilhouetteOutline(smallCtx, NATIVE_RES);

  destCtx.save();
  destCtx.imageSmoothingEnabled = false;
  destCtx.translate(destX, destY);
  destCtx.beginPath();
  destCtx.rect(0, 0, FRAME_SIZE, FRAME_SIZE);
  destCtx.clip();
  destCtx.drawImage(small, 0, 0, NATIVE_RES, NATIVE_RES, 0, 0, FRAME_SIZE, FRAME_SIZE);
  destCtx.restore();
}

export interface SpriteSheetResult {
  buffer: Buffer;
  frameSize: { width: number; height: number };
  sheetWidth: number;
  sheetHeight: number;
}

/**
 * Generates a full row-based sprite sheet PNG matching the layout in
 * Road Map/04_animation_spec_schema.md (one animation per row, frames left-to-right).
 *
 * This is a programmatic/procedural renderer, not hand-rigged art — it satisfies the
 * "MVP simplicity" allowance in the animation spec doc (palette recolor + overlays,
 * no per-limb skeletal rigging). Frames are rendered pixel-art style (low-res draw +
 * nearest-neighbor upscale) with tabby stripe detailing and a two-beat walk cycle.
 * A commissioned/hand-animated part library is still the recommended long-term
 * replacement (see Road Map doc 05, Phase 0).
 */
export function generateSpriteSheet(
  palette: Palette,
  accessory: Accessory,
  traits: Trait[]
): SpriteSheetResult {
  const sheetWidth = SHEET_COLS * FRAME_SIZE;
  const sheetHeight = SHEET_ROWS * FRAME_SIZE;
  const canvas = createCanvas(sheetWidth, sheetHeight);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, sheetWidth, sheetHeight);

  (Object.keys(ANIMATION_ROWS) as AnimationState[]).forEach((state) => {
    const row = ANIMATION_ROWS[state];
    const frameCount = ANIMATION_FRAME_COUNTS[state];

    for (let frame = 0; frame < frameCount; frame++) {
      const pose = poseFor(state, frame, frameCount);
      renderPixelFrame(ctx, frame * FRAME_SIZE, row * FRAME_SIZE, palette, accessory, traits, pose);
    }
  });

  return {
    buffer: canvas.toBuffer('image/png'),
    frameSize: { width: FRAME_SIZE, height: FRAME_SIZE },
    sheetWidth,
    sheetHeight,
  };
}

/** Small square PNG used as the system tray icon in the Electron shell template. */
export function generateTrayIcon(): Buffer {
  const size = 32;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.scale(size / 200, size / 200);
  drawCatFrame(ctx, 'orange', 'none', [], {
    bodyYOffset: 0,
    tailAngle: 0.2,
    eyeClosed: false,
    poseKind: 'normal',
    showZzz: false,
    showBolt: false,
    frontPawLift: 0,
    backPawLift: 0,
  });
  ctx.restore();
  return canvas.toBuffer('image/png');
}
