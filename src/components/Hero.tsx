import React from 'react';
import { Sparkles, Download, ArrowRight, ShieldCheck, Cpu, Terminal, Laptop } from 'lucide-react';
import { PetCanvasPreview } from './PetCanvasPreview';

interface HeroProps {
  onStartGenerator: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartGenerator }) => {
  return (
    <section id="hero-landing-section" className="relative pt-12 pb-20 overflow-hidden">
      {/* Background geometric radial balance rings */}
      <div id="hero-bg-ring-outer" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] border border-slate-200/50 rounded-full pointer-events-none" />
      <div id="hero-bg-ring-inner" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-slate-200/70 rounded-full pointer-events-none" />
      <div id="hero-bg-glow" className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-orange-100/60 blur-[100px] rounded-full pointer-events-none" />

      <div id="hero-content-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left column: Value Proposition & CTAs */}
        <div id="hero-left-column" className="lg:col-span-7 space-y-6 text-left">
          
          <div id="hero-pill-badge" className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-orange-600 text-xs font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>Interactive Desktop Companion Engine</span>
          </div>

          <h1 id="hero-main-title" className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.1]">
            Build your custom <br />
            <span className="text-orange-500">
              desktop companion.
            </span>
          </h1>

          <p id="hero-subtitle" className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
            Customize your cat companion’s coat palette, personality traits, and accessories. Download a lightweight, ready-to-run desktop app (Windows & Mac) that lives on your screen, idles automatically, and reacts when poked.
          </p>

          {/* Key Feature Bullets */}
          <div id="hero-features-list" className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Zero Setup Required</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
              <Laptop className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Windows & Mac Ready</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
              <Cpu className="w-4 h-4 text-sky-500 shrink-0" />
              <span>Weighted Behaviors</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div id="hero-cta-group" className="flex flex-wrap items-center gap-4 pt-4">
            <button
              id="hero-generate-cta"
              onClick={onStartGenerator}
              className="px-6 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-xl shadow-orange-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 group cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-white fill-white" />
              <span>Forge Your Companion Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </div>

        {/* Right column: Interactive Desktop Simulator Widget */}
        <div id="hero-right-column" className="lg:col-span-5 flex justify-center">
          <div id="hero-simulator-wrapper" className="w-full max-w-sm p-6 rounded-3xl bg-white border border-slate-100 shadow-2xl relative">
            
            {/* Header bar simulating macOS/Windows desktop window */}
            <div id="simulated-window-header" className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                <Terminal className="w-3 h-3" /> PetForge Desktop Shell
              </span>
            </div>

            {/* Simulated Desktop Stage */}
            <div id="hero-desktop-stage" className="flex flex-col items-center">
              <PetCanvasPreview
                palette="orange"
                accessory="bow"
                traits={['sleepy', 'playful']}
                width={200}
                height={200}
                showDesktopFrame={true}
              />

              <div id="simulator-info-box" className="mt-4 w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Companion Spec:</span>
                  <span className="text-orange-600 font-mono text-[11px] font-bold">Cat / Orange / Bow</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Active Traits:</span>
                  <span className="text-xs text-slate-800 font-semibold">😴 Sleepy, 🎾 Playful</span>
                </div>
                <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-200/60">
                  "Click the cat above to test poke reactions or toggle animation states!"
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
