import React, { useState } from 'react';
import { Download, CheckCircle2, Sparkles, Copy, ArrowLeft, Terminal, Cpu, HardDrive, Check } from 'lucide-react';
import { GeneratePetResponse } from '../types';
import { PetCanvasPreview } from './PetCanvasPreview';
import { calculateAnimationConfig } from '../lib/mockData';

interface ResultCardProps {
  response: GeneratePetResponse;
  onResetGenerator: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({ response, onResetGenerator }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const { petSpec, downloadUrl, specId, message, savedToSupabase } = response;
  const animConfig = calculateAnimationConfig(petSpec);

  // The server now returns a real generated package at /downloads/<file>.zip.
  // The only time this isn't real is the offline/local-fallback path in
  // GeneratorForm.tsx (server unreachable), which still returns a placeholder URL.
  const isRealPackage = downloadUrl.startsWith('/downloads/');

  const handleCopySpec = () => {
    navigator.clipboard.writeText(JSON.stringify(animConfig, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPackage = () => {
    setDownloading(true);

    if (isRealPackage) {
      // Real server-generated zip (Electron shell + sprite sheet + config) —
      // just trigger the browser's normal file download.
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `PetForge-${petSpec.species}-${petSpec.palette}-${specId.substring(0, 8)}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setDownloading(false);
      setDownloaded(true);
      return;
    }

    // Offline/local fallback — no server connection, so no real zip was ever
    // built. Download a spec preview instead so the button still does something.
    setTimeout(() => {
      const packageContent = `===================================================================
PETFORGE DESKTOP COMPANION PACKAGE (OFFLINE PREVIEW — no server connection)
Spec ID: ${specId}
Created At: ${new Date().toISOString()}
===================================================================

PET SPEC:
Species: ${petSpec.species}
Palette: ${petSpec.palette}
Traits: ${petSpec.traits.join(', ')}
Accessory: ${petSpec.accessory}

ANIMATION CONFIGURATION (animation-config.json):
${JSON.stringify(animConfig, null, 2)}

This was generated without a server connection, so no real Electron package
exists yet. Reconnect and regenerate to get the actual .zip.
`;

      const blob = new Blob([packageContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `PetForge-${petSpec.species}-${petSpec.palette}-${specId.substring(0, 8)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloading(false);
      setDownloaded(true);
    }, 600);
  };

  return (
    <section id="result-card-section" className="py-8 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div id="result-card-main" className="bg-white p-6 sm:p-10 rounded-[32px] border border-slate-100 shadow-2xl text-left space-y-8 relative overflow-hidden">
        
        {/* Background celebration glow */}
        <div id="result-bg-glow" className="absolute top-0 right-0 w-80 h-80 bg-orange-100/50 blur-[100px] rounded-full pointer-events-none" />

        {/* Success Banner */}
        <div id="result-header-banner" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 className="w-7 h-7 stroke-[2.2]" />
            </div>
            <div>
              <h2 id="result-heading" className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                Your Pet is Ready!
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Spec ID: <code className="text-orange-600 font-mono font-bold bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">{specId}</code>
                {savedToSupabase && (
                  <span className="ml-2 text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Saved to Supabase
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            id="create-another-pet-btn"
            onClick={onResetGenerator}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Forge Another Pet</span>
          </button>
        </div>

        {/* Main Content Grid */}
        <div id="result-content-grid" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Animated Pet Preview */}
          <div className="md:col-span-5 flex flex-col items-center">
            <PetCanvasPreview
              palette={petSpec.palette}
              accessory={petSpec.accessory}
              traits={petSpec.traits}
              width={220}
              height={220}
              showDesktopFrame={true}
            />
            <span className="text-[11px] text-slate-400 font-mono mt-3">
              Interactive Preview (Click to poke)
            </span>
          </div>

          {/* Download & Spec Actions */}
          <div className="md:col-span-7 space-y-5">
            
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 font-bold">Download Package:</span>
                <span className="text-slate-400 font-mono text-[10px]">{isRealPackage ? 'ZIP Archive' : 'Offline Preview'}</span>
              </div>

              {/* Primary Download Button */}
              <button
                id="download-pet-package-btn"
                onClick={handleDownloadPackage}
                disabled={downloading}
                className="w-full py-4 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-sm shadow-xl shadow-orange-200 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-5 h-5 stroke-[2.5]" />
                <span>
                  {downloading
                    ? 'Packaging Files...'
                    : downloaded
                    ? 'Download Again'
                    : isRealPackage
                    ? 'Download Desktop Package (.zip)'
                    : 'Download Spec Preview (.txt)'}
                </span>
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                {isRealPackage
                  ? 'Includes the Electron shell + generated sprite sheet. Unzip, npm install, npm start.'
                  : 'No server connection — this is a spec-only preview, not a real package.'}
              </p>

              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                <span>Direct Download Link:</span>
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-orange-600 hover:underline font-mono truncate max-w-[200px]"
                >
                  {downloadUrl}
                </a>
              </div>
            </div>

            {/* Spec Traits & State Machine Breakdown */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-orange-500" />
                Behavior Weights & Animation Transitions
              </h4>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {animConfig.idleBehavior.transitions.map((t, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <span className="capitalize text-slate-700 font-semibold">{t.to} State:</span>
                    <span className="font-mono font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                      {t.weight}x Weight
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* JSON Spec Inspector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-sky-500" />
                  Calculated Animation Config JSON
                </span>
                <button
                  id="copy-anim-config-btn"
                  onClick={handleCopySpec}
                  className="text-[11px] text-slate-700 hover:text-slate-900 flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-slate-200 transition-colors shadow-sm"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-slate-400" />}
                  <span>{copied ? 'Copied Config' : 'Copy Config'}</span>
                </button>
              </div>

              <pre className="text-[11px] font-mono bg-slate-50 p-4 rounded-2xl border border-slate-200 text-slate-800 max-h-36 overflow-y-auto">
{JSON.stringify(animConfig, null, 2)}
              </pre>
            </div>

          </div>

        </div>

        {/* Message Notice */}
        {message && (
          <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-orange-800 text-xs flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0 text-orange-500" />
            <span>{message}</span>
          </div>
        )}

      </div>

    </section>
  );
};
