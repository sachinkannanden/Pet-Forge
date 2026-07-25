import React from 'react';
import { Sparkles, Database, History, Cat } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

interface NavbarProps {
  onOpenSupabaseModal: () => void;
  onOpenMyPetsDrawer: () => void;
  savedPetsCount: number;
  activeTab: 'generator' | 'landing';
  setActiveTab: (tab: 'generator' | 'landing') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSupabaseModal,
  onOpenMyPetsDrawer,
  savedPetsCount,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header id="app-header" className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 text-slate-800 shadow-sm">
      <div id="app-header-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand logo & tagline */}
        <div id="brand-logo-group" className="flex items-center gap-3">
          <button
            id="brand-home-button"
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <div id="brand-icon-box" className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-200 group-hover:scale-105 transition-transform">
              <Cat className="w-5 h-5 stroke-[2.2] text-white" />
            </div>
            <div>
              <div id="brand-title" className="font-extrabold text-xl tracking-tight text-slate-900 flex items-center gap-1.5">
                PetForge
                <span id="brand-beta-badge" className="text-[10px] font-bold uppercase tracking-wider bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full border border-orange-200">
                  MVP
                </span>
              </div>
              <p id="brand-subtitle" className="text-xs text-slate-500 hidden sm:block">
                Desktop Companion Generator
              </p>
            </div>
          </button>
        </div>

        {/* Center navigation controls */}
        <nav id="main-nav-menu" className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60">
          <button
            id="nav-landing-tab"
            onClick={() => setActiveTab('landing')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              activeTab === 'landing'
                ? 'bg-white text-slate-900 font-bold shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Overview
          </button>
          <button
            id="nav-generator-tab"
            onClick={() => setActiveTab('generator')}
            className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'generator'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Forge My Pet
          </button>
        </nav>

        {/* Right action controls */}
        <div id="nav-actions-group" className="flex items-center gap-2">
          {/* Supabase status button */}
          <button
            id="supabase-status-button"
            onClick={onOpenSupabaseModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 border border-slate-200 transition-colors"
            title="View Supabase Schema & Config"
          >
            <Database className={`w-3.5 h-3.5 ${isSupabaseConfigured ? 'text-emerald-600' : 'text-orange-500'}`} />
            <span id="supabase-status-text" className="hidden md:inline">
              {isSupabaseConfigured ? 'Supabase Connected' : 'Supabase Config'}
            </span>
            <span
              id="supabase-indicator-dot"
              className={`w-2 h-2 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'}`}
            />
          </button>

          {/* My Pets Library Drawer Trigger */}
          <button
            id="my-pets-drawer-button"
            onClick={onOpenMyPetsDrawer}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 border border-slate-200 transition-colors relative"
          >
            <History className="w-3.5 h-3.5 text-orange-500" />
            <span id="my-pets-button-text" className="hidden sm:inline">My Pets</span>
            {savedPetsCount > 0 && (
              <span id="my-pets-counter-badge" className="bg-orange-500 text-white font-bold text-[10px] px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                {savedPetsCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
};
