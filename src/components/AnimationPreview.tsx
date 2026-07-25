import React, { useState } from 'react';
import { Sparkles, Moon, Search, Zap, Frown, Activity, Play } from 'lucide-react';
import { Trait, Palette, Accessory } from '../types';
import { PALETTE_OPTIONS } from '../lib/mockData';

interface AnimationPreviewProps {
  traits: Trait[];
  palette: Palette;
  accessory?: Accessory;
  onTriggerPoke?: () => void;
}

export const AnimationPreview: React.FC<AnimationPreviewProps> = ({
  traits,
  palette,
  accessory = 'none',
  onTriggerPoke,
}) => {
  const [isPoked, setIsPoked] = useState(false);
  const [activeTab, setActiveTab] = useState<'bounce' | 'idle' | 'pulse'>('bounce');

  const paletteOption = PALETTE_OPTIONS.find((p) => p.id === palette) || PALETTE_OPTIONS[0];

  // Trigger poke bounce animation reset
  const handlePokeClick = () => {
    setIsPoked(true);
    if (onTriggerPoke) onTriggerPoke();
    setTimeout(() => {
      setIsPoked(false);
    }, 800);
  };

  // Determine key motion parameters based on selected traits
  const hasSleepy = traits.includes('sleepy');
  const hasPlayful = traits.includes('playful');
  const hasCurious = traits.includes('curious');
  const hasGrumpy = traits.includes('grumpy');

  // Animation duration calculation
  let animationDuration = '1.8s';
  let animationName = 'petIdleDefault';
  let traitLabel = 'Balanced Personality';

  if (hasPlayful && hasCurious) {
    animationDuration = '0.7s';
    animationName = 'petPlayfulCurious';
    traitLabel = 'Hyper Curious Zoomies';
  } else if (hasPlayful && hasSleepy) {
    animationDuration = '1.2s';
    animationName = 'petPlayfulSleepy';
    traitLabel = 'Nap & Zoom Nap Combo';
  } else if (hasPlayful) {
    animationDuration = '0.6s';
    animationName = 'petPlayfulBounce';
    traitLabel = 'High Energy Zoomies';
  } else if (hasSleepy && hasGrumpy) {
    animationDuration = '3.0s';
    animationName = 'petSleepyGrumpy';
    traitLabel = 'Heavy Snooper Slumber';
  } else if (hasSleepy) {
    animationDuration = '2.8s';
    animationName = 'petSleepyBreathe';
    traitLabel = 'Gentle Taskbar Nap';
  } else if (hasCurious) {
    animationDuration = '1.4s';
    animationName = 'petCuriousScan';
    traitLabel = 'Screen Edge Inspector';
  } else if (hasGrumpy) {
    animationDuration = '2.2s';
    animationName = 'petGrumpyStomp';
    traitLabel = 'Sassy Side-Glance Stomp';
  }

  // Energy Tempo index calculation (0-100)
  let tempoScore = 50;
  if (hasPlayful) tempoScore += 35;
  if (hasCurious) tempoScore += 15;
  if (hasSleepy) tempoScore -= 30;
  if (hasGrumpy) tempoScore -= 10;
  tempoScore = Math.max(10, Math.min(100, tempoScore));

  return (
    <div id="trait-animation-preview-card" className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 text-left space-y-4 relative overflow-hidden shadow-sm">
      {/* Inline Keyframe Styles for Trait Motions */}
      <style>{`
        @keyframes petIdleDefault {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-8px) scale(1.03); }
        }

        @keyframes petPlayfulBounce {
          0%, 100% { transform: translateY(0px) scale(1) rotate(0deg); }
          30% { transform: translateY(-24px) scale(1.08) rotate(-6deg); }
          60% { transform: translateY(-12px) scale(0.96) rotate(6deg); }
          80% { transform: translateY(-4px) scale(1.02); }
        }

        @keyframes petSleepyBreathe {
          0%, 100% { transform: translateY(0px) scale(1, 0.94); }
          50% { transform: translateY(-4px) scale(1.03, 1.05); }
        }

        @keyframes petCuriousScan {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-6px) rotate(-10deg) scale(1.04); }
          75% { transform: translateY(-6px) rotate(10deg) scale(1.04); }
        }

        @keyframes petGrumpyStomp {
          0%, 100% { transform: translateY(0px) scale(1); }
          20% { transform: translateY(-12px) scale(0.95); }
          30% { transform: translateY(3px) scale(1.08, 0.88); }
          40% { transform: translateY(0px) scale(1); }
        }

        @keyframes petPlayfulCurious {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          25% { transform: translateY(-20px) rotate(-12deg) scale(1.1); }
          50% { transform: translateY(0px) rotate(0deg) scale(0.95); }
          75% { transform: translateY(-14px) rotate(12deg) scale(1.08); }
        }

        @keyframes petPlayfulSleepy {
          0%, 100% { transform: translateY(0px) scale(1); }
          40% { transform: translateY(-18px) scale(1.06) rotate(-4deg); }
          80% { transform: translateY(-2px) scale(0.96); }
        }

        @keyframes petSleepyGrumpy {
          0%, 100% { transform: translateY(0px) scale(1, 0.92); }
          60% { transform: translateY(-5px) scale(1.02, 1.04) rotate(-3deg); }
        }

        @keyframes pokeSpring {
          0% { transform: scale(1) rotate(0deg); }
          20% { transform: scale(1.3, 0.7) rotate(-15deg); }
          40% { transform: scale(0.8, 1.2) rotate(15deg); }
          60% { transform: scale(1.1, 0.9) rotate(-8deg); }
          80% { transform: scale(0.95, 1.05) rotate(4deg); }
          100% { transform: scale(1) rotate(0deg); }
        }

        @keyframes floatZzz {
          0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
          50% { opacity: 1; transform: translate(8px, -14px) scale(1); }
          100% { opacity: 0; transform: translate(16px, -28px) scale(1.3); }
        }

        @keyframes sparklePop {
          0% { opacity: 0; transform: scale(0) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.2) rotate(180deg); }
          100% { opacity: 0; transform: scale(0) rotate(360deg); }
        }

        .animate-poke-spring {
          animation: pokeSpring 0.7s cubic-bezier(0.36, 0.07, 0.19, 0.97) infinite !important;
        }

        .floating-zzz-1 { animation: floatZzz 2.4s infinite linear; }
        .floating-zzz-2 { animation: floatZzz 2.4s infinite linear 1.2s; }
        .sparkle-pop-1 { animation: sparklePop 1.2s infinite ease-in-out; }
        .sparkle-pop-2 { animation: sparklePop 1.2s infinite ease-in-out 0.6s; }
      `}</style>

      {/* Header with Title and Mode Toggles */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-orange-500 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900 tracking-tight">
              Personality Animation Feedback
            </h4>
            <p className="text-[10px] text-slate-500">
              Live motion cadence computed from selected traits
            </p>
          </div>
        </div>

        {/* Mode Selector Pill Buttons */}
        <div className="flex items-center gap-1 bg-slate-200/60 p-0.5 rounded-xl text-[10px] font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('bounce')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              activeTab === 'bounce'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bounce
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('idle')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              activeTab === 'idle'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Idle Cadence
          </button>
        </div>
      </div>

      {/* Main Animation Stage */}
      <div className="relative h-32 bg-white rounded-xl border border-slate-200/80 flex items-center justify-center overflow-hidden shadow-inner group">
        {/* Stage background grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:12px_12px] opacity-70" />

        {/* Trait floating particle effects */}
        {hasSleepy && (
          <div className="absolute top-4 right-12 font-mono font-bold text-indigo-400 text-xs pointer-events-none select-none">
            <span className="absolute floating-zzz-1">z</span>
            <span className="absolute floating-zzz-2">Z</span>
          </div>
        )}

        {hasPlayful && (
          <div className="absolute inset-0 pointer-events-none flex justify-between px-8 items-center">
            <Sparkles className="w-4 h-4 text-orange-400 sparkle-pop-1" />
            <Sparkles className="w-4 h-4 text-amber-400 sparkle-pop-2" />
          </div>
        )}

        {hasCurious && (
          <div className="absolute bottom-2 left-4 text-[10px] font-mono text-sky-500 font-bold flex items-center gap-1 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
            <Search className="w-3 h-3" /> Inspecting Cursor
          </div>
        )}

        {/* Animated Companion Avatar Box */}
        <div
          onClick={handlePokeClick}
          className={`relative z-10 w-20 h-20 rounded-2xl flex flex-col items-center justify-center shadow-lg transition-all cursor-pointer ${
            isPoked ? 'animate-poke-spring' : ''
          }`}
          style={{
            backgroundColor: paletteOption.bgHex,
            borderWidth: '2px',
            borderColor: paletteOption.borderHex,
            animationName: isPoked ? undefined : activeTab === 'idle' ? 'petIdleDefault' : animationName,
            animationDuration: isPoked ? '0.7s' : animationDuration,
            animationIterationCount: 'infinite',
            animationTimingFunction: 'ease-in-out',
          }}
          title="Click to trigger poke reaction!"
        >
          {/* Facial Expression based on traits */}
          <div className="text-2xl select-none transition-transform group-hover:scale-110">
            {hasGrumpy ? '😼' : hasSleepy ? '😴' : hasPlayful ? '😸' : hasCurious ? '🧐' : '🐱'}
          </div>

          {/* Accessory Badge */}
          {accessory !== 'none' && (
            <span className="text-xs absolute -top-2 -right-2 bg-white px-1.5 py-0.5 rounded-full border border-slate-200 shadow-sm">
              {accessory === 'bow' && '🎀'}
              {accessory === 'collar' && '🔔'}
              {accessory === 'hat' && '🎩'}
            </span>
          )}

          {/* Tail indicator */}
          <div
            className="w-2 h-4 rounded-full absolute -bottom-1 right-2 opacity-80"
            style={{ backgroundColor: paletteOption.borderHex }}
          />
        </div>

        {/* Floor Shadow */}
        <div className="absolute bottom-3 w-16 h-2 bg-slate-300/40 rounded-full blur-[2px] pointer-events-none" />

        {/* Interactive Poke Hint Overlay */}
        <button
          type="button"
          onClick={handlePokeClick}
          className="absolute top-2 right-2 bg-slate-900/80 hover:bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded-lg border border-slate-700 shadow-sm flex items-center gap-1 transition-all"
        >
          <Play className="w-2.5 h-2.5 fill-white" />
          <span>Poke Bounce</span>
        </button>
      </div>

      {/* Traits Behavior Breakdown */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Active Trait Preset:</span>
          <span className="font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
            {traitLabel}
          </span>
        </div>

        {/* Energy Tempo Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-orange-500" /> State Machine Motion Tempo
            </span>
            <span className="font-mono text-slate-800">{tempoScore}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-full transition-all duration-500"
              style={{ width: `${tempoScore}%` }}
            />
          </div>
        </div>

        {/* Selected Trait Badges */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {traits.length === 0 && (
            <span className="text-[11px] text-slate-400 italic">No traits selected (Standard default motion)</span>
          )}
          {traits.map((t) => (
            <span
              key={t}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 capitalize bg-white text-slate-800 border-slate-200 shadow-2xs"
            >
              {t === 'sleepy' && <Moon className="w-3 h-3 text-indigo-500" />}
              {t === 'curious' && <Search className="w-3 h-3 text-sky-500" />}
              {t === 'playful' && <Zap className="w-3 h-3 text-orange-500" />}
              {t === 'grumpy' && <Frown className="w-3 h-3 text-rose-500" />}
              <span>{t}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
