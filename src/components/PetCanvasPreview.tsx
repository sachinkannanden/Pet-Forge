import React, { useRef, useEffect, useState } from 'react';
import { Palette, Accessory, Trait, AnimationState } from '../types';

interface PetCanvasPreviewProps {
  palette: Palette;
  accessory: Accessory;
  traits: Trait[];
  currentAnimation?: AnimationState;
  onStateChange?: (newState: AnimationState) => void;
  width?: number;
  height?: number;
  showDesktopFrame?: boolean;
}

export const PetCanvasPreview: React.FC<PetCanvasPreviewProps> = ({
  palette,
  accessory,
  traits,
  currentAnimation = 'idle',
  onStateChange,
  width = 240,
  height = 240,
  showDesktopFrame = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeState, setActiveState] = useState<AnimationState>(currentAnimation);
  const [isPoked, setIsPoked] = useState(false);

  // Sync external state changes
  useEffect(() => {
    if (currentAnimation && currentAnimation !== activeState) {
      setActiveState(currentAnimation);
    }
  }, [currentAnimation]);

  // Handle click / poke interaction
  const handleCanvasClick = () => {
    setIsPoked(true);
    setActiveState('poke_reaction');
    if (onStateChange) onStateChange('poke_reaction');

    setTimeout(() => {
      setIsPoked(false);
      setActiveState('idle');
      if (onStateChange) onStateChange('idle');
    }, 1800);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let stepCount = 0;

    const drawPet = () => {
      stepCount++;

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2 + 10;
      const scale = width / 200;

      ctx.save();
      ctx.scale(scale, scale);

      // Color Palette Mappings
      let bodyColor = '#f97316'; // Orange
      let earInnerColor = '#fdba74';
      let stripeColor = '#c2410c';
      let eyeColor = '#fbbf24';

      if (palette === 'black') {
        bodyColor = '#1f2937';
        earInnerColor = '#374151';
        stripeColor = '#111827';
        eyeColor = '#38bdf8';
      } else if (palette === 'white') {
        bodyColor = '#f8fafc';
        earInnerColor = '#f472b6';
        stripeColor = '#e2e8f0';
        eyeColor = '#34d399';
      } else if (palette === 'gray') {
        bodyColor = '#64748b';
        earInnerColor = '#94a3b8';
        stripeColor = '#334155';
        eyeColor = '#a855f7';
      } else if (palette === 'calico') {
        bodyColor = '#d97706';
        earInnerColor = '#fde68a';
        stripeColor = '#1e293b';
        eyeColor = '#22c55e';
      }

      // Calculate state offsets & animations
      let bodyYOffset = Math.sin(stepCount * 0.1) * 3;
      let tailAngle = Math.sin(stepCount * 0.08) * 0.3;
      let eyeClosed = false;

      if (activeState === 'walk') {
        bodyYOffset = Math.abs(Math.sin(stepCount * 0.2)) * -6;
        tailAngle = Math.sin(stepCount * 0.25) * 0.5;
      } else if (activeState === 'sleep') {
        bodyYOffset = Math.sin(stepCount * 0.03) * 1.5;
        tailAngle = 0.1;
        eyeClosed = true;
      } else if (activeState === 'poke_reaction') {
        bodyYOffset = -12 + Math.sin(stepCount * 0.4) * 4;
        tailAngle = Math.sin(stepCount * 0.5) * 0.8;
      } else if (activeState === 'stretch') {
        bodyYOffset = 4 + Math.sin(stepCount * 0.1) * 2;
        tailAngle = -0.5;
      }

      // Draw Shadow
      ctx.beginPath();
      ctx.ellipse(100, 150, 38, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fill();

      // Draw Tail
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
      }
      ctx.restore();

      // Draw Body
      ctx.beginPath();
      if (activeState === 'sleep') {
        ctx.ellipse(100, 125 + bodyYOffset, 36, 26, 0, 0, Math.PI * 2);
      } else if (activeState === 'sit') {
        ctx.ellipse(100, 120 + bodyYOffset, 30, 32, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(100, 122 + bodyYOffset, 32, 28, 0, 0, Math.PI * 2);
      }
      ctx.fillStyle = bodyColor;
      ctx.fill();

      // Calico Patches
      if (palette === 'calico') {
        ctx.beginPath();
        ctx.arc(85, 115 + bodyYOffset, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(115, 130 + bodyYOffset, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
      }

      // Paws
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(82, 145 + bodyYOffset, 8, 0, Math.PI * 2);
      ctx.arc(118, 145 + bodyYOffset, 8, 0, Math.PI * 2);
      ctx.fill();

      // Draw Head
      const headY = 88 + bodyYOffset;
      ctx.beginPath();
      ctx.arc(100, headY, 26, 0, Math.PI * 2);
      ctx.fillStyle = bodyColor;
      ctx.fill();

      // Ears
      // Left Ear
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

      // Right Ear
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
      if (eyeClosed || traits.includes('sleepy') && activeState === 'sleep') {
        // Closed sleep eyes (arcs)
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = palette === 'white' ? '#475569' : '#0f172a';
        ctx.beginPath();
        ctx.arc(90, headY - 2, 5, 0.1, Math.PI - 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(110, headY - 2, 5, 0.1, Math.PI - 0.1);
        ctx.stroke();
      } else {
        // Open Eyes
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.ellipse(90, headY - 2, 6, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(110, headY - 2, 6, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pupils
        ctx.fillStyle = '#0f172a';
        const pupilWidth = traits.includes('playful') ? 3 : traits.includes('grumpy') ? 1.5 : 2.5;
        ctx.beginPath();
        ctx.ellipse(90, headY - 2, pupilWidth, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(110, headY - 2, pupilWidth, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eye shine
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(88, headY - 4, 2, 0, Math.PI * 2);
        ctx.arc(108, headY - 4, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nose & Mouth
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(98, headY + 5);
      ctx.lineTo(102, headY + 5);
      ctx.lineTo(100, headY + 8);
      ctx.fill();

      // Whiskers
      ctx.strokeStyle = palette === 'white' ? '#94a3b8' : 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1.2;
      // Left whiskers
      ctx.beginPath();
      ctx.moveTo(85, headY + 6);
      ctx.lineTo(65, headY + 3);
      ctx.moveTo(85, headY + 9);
      ctx.lineTo(65, headY + 11);
      ctx.stroke();
      // Right whiskers
      ctx.beginPath();
      ctx.moveTo(115, headY + 6);
      ctx.lineTo(135, headY + 3);
      ctx.moveTo(115, headY + 9);
      ctx.lineTo(135, headY + 11);
      ctx.stroke();

      // Draw Accessories
      if (accessory === 'bow') {
        ctx.fillStyle = '#ef4444'; // Red bow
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
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(100, headY + 16, 14, 0.2, Math.PI - 0.2);
        ctx.stroke();
        // Bell
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(100, headY + 22, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (accessory === 'hat') {
        ctx.fillStyle = '#0f172a';
        // Brim
        ctx.beginPath();
        ctx.ellipse(100, headY - 22, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Crown
        ctx.fillRect(90, headY - 40, 20, 18);
        // Ribbon
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(90, headY - 26, 20, 4);
      }

      // Heart / Emotion Effect on poke
      if (isPoked) {
        ctx.font = '20px sans-serif';
        ctx.fillText('⚡', 100, headY - 45);
      } else if (activeState === 'sleep') {
        ctx.font = '16px sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText('z Z z', 125, headY - 20);
      }

      ctx.restore();

      animId = requestAnimationFrame(drawPet);
    };

    drawPet();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [palette, accessory, traits, activeState, isPoked, width, height]);

  return (
    <div id="pet-canvas-preview-container" className="flex flex-col items-center">
      {/* Outer frame container */}
      <div
        id="pet-canvas-frame"
        onClick={handleCanvasClick}
        className={`relative group cursor-pointer transition-transform duration-200 hover:scale-[1.02] ${
          showDesktopFrame
            ? 'p-4 rounded-[48px] bg-white border-2 border-orange-100 shadow-2xl shadow-orange-500/10'
            : ''
        }`}
      >
        {/* Desktop Taskbar / Ground Visualizer */}
        {showDesktopFrame && (
          <div id="desktop-wallpaper-sim" className="absolute inset-0 rounded-[48px] bg-slate-50/60 overflow-hidden pointer-events-none">
            <div id="wallpaper-grid" className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-60" />
            <div id="simulated-taskbar" className="absolute bottom-0 inset-x-0 h-10 bg-white/90 border-t border-slate-100 flex items-center justify-between px-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
                <span className="text-[10px] text-slate-500 font-mono font-semibold">Desktop Active</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">64x64 Sprite</span>
            </div>
          </div>
        )}

        {/* The Animated Canvas */}
        <canvas
          id="pet-sprite-canvas"
          ref={canvasRef}
          width={width}
          height={height}
          className="relative z-10 block rounded-2xl touch-manipulation"
        />

        {/* Hover hint */}
        <div id="canvas-poke-hint" className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md">
          Click to poke!
        </div>
      </div>

      {/* Animation State Quick Controller */}
      <div id="animation-state-controller" className="mt-4 flex flex-wrap items-center justify-center gap-1.5 max-w-xs">
        {(['idle', 'walk', 'sit', 'sleep', 'stretch'] as AnimationState[]).map((state) => (
          <button
            key={state}
            id={`anim-state-btn-${state}`}
            onClick={() => {
              setActiveState(state);
              if (onStateChange) onStateChange(state);
            }}
            className={`px-3 py-1.5 text-[11px] font-bold rounded-xl capitalize transition-all cursor-pointer ${
              activeState === state
                ? 'bg-orange-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80 border border-slate-200/60'
            }`}
          >
            {state}
          </button>
        ))}
      </div>
    </div>
  );
};
