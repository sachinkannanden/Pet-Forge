import React, { useState } from 'react';
import { Sparkles, Check, AlertCircle, RefreshCw, Info, HelpCircle } from 'lucide-react';
import { Species, Palette, Trait, Accessory, PetSpec, GeneratePetResponse } from '../types';
import { PALETTE_OPTIONS, TRAIT_OPTIONS, ACCESSORY_OPTIONS } from '../lib/mockData';
import { PetCanvasPreview } from './PetCanvasPreview';
import { AnimationPreview } from './AnimationPreview';

interface GeneratorFormProps {
  onPetGenerated: (response: GeneratePetResponse) => void;
}

export const GeneratorForm: React.FC<GeneratorFormProps> = ({ onPetGenerated }) => {
  const [species, setSpecies] = useState<Species>('cat');
  const [palette, setPalette] = useState<Palette>('orange');
  const [traits, setTraits] = useState<Trait[]>(['sleepy', 'curious']);
  const [accessory, setAccessory] = useState<Accessory>('bow');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Toggle trait selection with max 2 constraint
  const handleTraitToggle = (traitId: Trait) => {
    if (traits.includes(traitId)) {
      setTraits(traits.filter((t) => t !== traitId));
      setErrorMessage(null);
    } else {
      if (traits.length >= 2) {
        setErrorMessage('Maximum 2 traits allowed for MVP pet specs.');
        return;
      }
      setTraits([...traits, traitId]);
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    const petSpec: PetSpec = {
      species,
      palette,
      traits: traits.length > 0 ? traits : ['sleepy'],
      accessory,
    };

    try {
      const res = await fetch('/api/generate-pet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(petSpec),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data: GeneratePetResponse = await res.json();
      onPetGenerated(data);
    } catch (err: any) {
      console.warn('API call failed or running offline, using local fallback response:', err);
      // Fallback generator response if server environment is disconnected
      const fallbackId = `spec_local_${Date.now()}`;
      onPetGenerated({
        specId: fallbackId,
        downloadUrl: `https://placeholder.example.com/pet-${petSpec.palette}-${fallbackId}.zip`,
        petSpec,
        createdAt: new Date().toISOString(),
        message: 'Pet spec created via client generator fallback!',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="generator-form-section" className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Title Header */}
      <div id="generator-header" className="text-center max-w-xl mx-auto mb-8 space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive Companion Generator</span>
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
          Forge Your Pet Spec
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Select your desktop cat’s traits below to assemble the spec and download package.
        </p>
      </div>

      <div id="generator-workspace-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Controls Column */}
        <form
          id="pet-generator-form"
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xl space-y-8 text-left"
        >
          {/* 1. Species Selection */}
          <div id="field-species-group" className="space-y-2">
            <div className="flex items-center justify-between">
              <label id="label-species" className="block text-xs font-bold uppercase tracking-widest text-slate-400">
                1. Species
              </label>
              <span className="text-[11px] text-orange-600 font-mono font-bold">MVP Flagship</span>
            </div>
            <select
              id="select-species"
              value={species}
              onChange={(e) => setSpecies(e.target.value as Species)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all cursor-pointer"
            >
              <option value="cat">🐱 Cat (Desktop Companion MVP)</option>
            </select>
            <p className="text-[11px] text-slate-500">
              Note: Cat is our flagship species with full 6-animation state machine rigging. More species coming soon.
            </p>
          </div>

          {/* 2. Palette Swatches */}
          <div id="field-palette-group" className="space-y-3">
            <label id="label-palette" className="block text-xs font-bold uppercase tracking-widest text-slate-400">
              2. Coat Palette Swatches
            </label>
            <div id="palette-options-grid" className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PALETTE_OPTIONS.map((p) => {
                const isSelected = palette === p.id;
                return (
                  <button
                    key={p.id}
                    id={`palette-swatch-${p.id}`}
                    type="button"
                    onClick={() => setPalette(p.id)}
                    className={`p-3 rounded-2xl border transition-all text-left flex items-start gap-3 relative cursor-pointer ${
                      isSelected
                        ? 'bg-orange-50 border-orange-500 shadow-md shadow-orange-100 ring-1 ring-orange-500/40'
                        : 'bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-slate-100/50'
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-lg shrink-0 border border-black/10 shadow-inner flex items-center justify-center mt-0.5"
                      style={{ backgroundColor: p.bgHex }}
                    >
                      {isSelected && (
                        <Check className={`w-4 h-4 stroke-[3] ${p.id === 'white' ? 'text-slate-900' : 'text-white'}`} />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-800">{p.name}</div>
                      <div className="text-[10px] text-slate-500 leading-tight mt-0.5">{p.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Traits Multi-Select */}
          <div id="field-traits-group" className="space-y-3">
            <div className="flex items-center justify-between">
              <label id="label-traits" className="block text-xs font-bold uppercase tracking-widest text-slate-400">
                3. Personality Traits
              </label>
              <span className={`text-xs font-mono px-2.5 py-0.5 rounded-full border ${
                traits.length === 2
                  ? 'bg-orange-50 border-orange-200 text-orange-600 font-bold'
                  : 'bg-slate-100 border-slate-200 text-slate-600'
              }`}>
                {traits.length} / 2 Selected
              </span>
            </div>

            <div id="traits-options-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TRAIT_OPTIONS.map((t) => {
                const isSelected = traits.includes(t.id);
                return (
                  <button
                    key={t.id}
                    id={`trait-option-${t.id}`}
                    type="button"
                    onClick={() => handleTraitToggle(t.id)}
                    className={`p-3 rounded-2xl border transition-all text-left flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-orange-50/90 border-orange-500 text-slate-900 shadow-sm'
                        : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-xl shrink-0 mt-0.5">{t.emoji}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-800">{t.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-orange-600 stroke-[3]" />}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{t.description}</p>
                      <span className="text-[10px] font-mono text-orange-600 font-semibold block mt-1">{t.effectText}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Trait Animation Feedback Widget */}
            <div className="pt-1">
              <AnimationPreview
                traits={traits}
                palette={palette}
                accessory={accessory}
              />
            </div>
          </div>

          {/* 4. Accessory Single Select */}
          <div id="field-accessory-group" className="space-y-3">
            <label id="label-accessory" className="block text-xs font-bold uppercase tracking-widest text-slate-400">
              4. Accessory
            </label>
            <div id="accessory-options-grid" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ACCESSORY_OPTIONS.map((a) => {
                const isSelected = accessory === a.id;
                return (
                  <button
                    key={a.id}
                    id={`accessory-option-${a.id}`}
                    type="button"
                    onClick={() => setAccessory(a.id)}
                    className={`p-3 rounded-2xl border transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                      isSelected
                        ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold shadow-sm ring-1 ring-orange-500/40'
                        : 'bg-slate-50/80 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-lg mb-1">{a.emoji}</span>
                    <span className="text-xs font-bold text-slate-800">{a.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Message banner */}
          {errorMessage && (
            <div id="generator-error-banner" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit Button */}
          <div id="submit-button-wrapper" className="pt-2">
            <button
              id="generate-my-pet-submit-button"
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-black text-base shadow-xl shadow-orange-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Assembling Pet Spec Package...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 fill-white" />
                  <span>Generate My Pet</span>
                </>
              )}
            </button>
          </div>

        </form>

        {/* Live Sprite Canvas Preview Column */}
        <div id="generator-preview-column" className="lg:col-span-5 space-y-4 sticky top-20">
          <div id="live-preview-card" className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl text-center space-y-4">
            
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                Live Spec Preview
              </h3>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200">
                64x64 Frame
              </span>
            </div>

            {/* Interactive Canvas */}
            <PetCanvasPreview
              palette={palette}
              accessory={accessory}
              traits={traits}
              width={220}
              height={220}
              showDesktopFrame={true}
            />

            {/* Live Spec Summary */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-left space-y-2">
              <div className="text-[11px] text-slate-400 font-mono uppercase tracking-wider font-bold">
                Current Spec JSON Body:
              </div>
              <pre className="text-xs font-mono bg-white p-3 rounded-xl border border-slate-200 text-slate-800 overflow-x-auto">
{JSON.stringify(
  {
    species,
    palette,
    traits,
    accessory,
  },
  null,
  2
)}
              </pre>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              "Click 'Generate My Pet' to dispatch this payload to /api/generate-pet and obtain your desktop zip package."
            </p>

          </div>
        </div>

      </div>

    </section>
  );
};
