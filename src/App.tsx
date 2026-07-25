import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { GeneratorForm } from './components/GeneratorForm';
import { ResultCard } from './components/ResultCard';
import { MyPetsDrawer } from './components/MyPetsDrawer';
import { SupabaseSetupModal } from './components/SupabaseSetupModal';
import { GeneratePetResponse, PetSpecRecord } from './types';
import { fetchUserPetSpecs, saveLocalPetRecord } from './lib/supabase';
import { Sparkles, Heart } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'landing' | 'generator'>('landing');
  const [generatedResult, setGeneratedResult] = useState<GeneratePetResponse | null>(null);

  const [savedPets, setSavedPets] = useState<PetSpecRecord[]>([]);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isMyPetsDrawerOpen, setIsMyPetsDrawerOpen] = useState(false);

  // Load saved pets on mount
  useEffect(() => {
    async function loadPets() {
      const records = await fetchUserPetSpecs();
      setSavedPets(records);
    }
    loadPets();
  }, []);

  // Handle generation response from form
  const handlePetGenerated = (response: GeneratePetResponse) => {
    setGeneratedResult(response);

    // Save spec record locally
    try {
      const newRecord = saveLocalPetRecord(response.petSpec, response.downloadUrl, response.specId);
      setSavedPets((prev) => [newRecord, ...prev.filter((p) => p.id !== newRecord.id)]);
    } catch (err) {
      console.warn('Saved pet record handler exception:', err);
    }
  };

  const handleSelectPetFromDrawer = (record: PetSpecRecord) => {
    setGeneratedResult({
      specId: record.id,
      downloadUrl: record.download_url || `https://placeholder.example.com/pet-${record.palette}-${record.id}.zip`,
      petSpec: record.spec_json || {
        species: record.species,
        palette: record.palette,
        traits: record.traits,
        accessory: record.accessory,
      },
      createdAt: record.created_at,
    });
    setActiveTab('generator');
  };

  const handleClearSavedPets = () => {
    localStorage.removeItem('petforge_saved_specs_v1');
    setSavedPets([]);
  };

  return (
    <div id="petforge-app-root" className="min-h-screen bg-[#FDFBFA] text-slate-900 flex flex-col font-sans selection:bg-orange-500 selection:text-white antialiased">
      
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'landing') setGeneratedResult(null);
        }}
        savedPetsCount={savedPets.length}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenMyPetsDrawer={() => setIsMyPetsDrawerOpen(true)}
      />

      {/* Main App Content View Area */}
      <main id="app-main-content" className="flex-1">
        {activeTab === 'landing' ? (
          <div id="landing-view-container" className="space-y-4">
            <Hero onStartGenerator={() => setActiveTab('generator')} />
            <HowItWorks />
          </div>
        ) : (
          <div id="generator-view-container" className="py-6">
            {generatedResult ? (
              <ResultCard
                response={generatedResult}
                onResetGenerator={() => setGeneratedResult(null)}
              />
            ) : (
              <GeneratorForm onPetGenerated={handlePetGenerated} />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer id="app-footer" className="border-t border-slate-200/80 bg-white py-8 text-slate-500 text-xs text-center">
        <div id="footer-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">PetForge</span>
            <span>• Desktop Companion Generator & Supabase Backend Wiring</span>
          </div>

          <div className="flex items-center gap-4 text-slate-600">
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="hover:text-orange-600 transition-colors cursor-pointer"
            >
              Supabase Docs & SQL
            </button>
            <button
              onClick={() => setIsMyPetsDrawerOpen(true)}
              className="hover:text-orange-600 transition-colors cursor-pointer"
            >
              My Pets ({savedPets.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <SupabaseSetupModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      <MyPetsDrawer
        isOpen={isMyPetsDrawerOpen}
        onClose={() => setIsMyPetsDrawerOpen(false)}
        savedPets={savedPets}
        onSelectPet={handleSelectPetFromDrawer}
        onClearPets={handleClearSavedPets}
      />

    </div>
  );
}
