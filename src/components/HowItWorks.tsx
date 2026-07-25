import React from 'react';
import { Sliders, Layers, PackageCheck, Zap } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Pick Traits & Accessories',
      description: 'Choose your cat’s coat palette (Orange, Black, White, Gray, Calico), traits (Sleepy, Curious, Grumpy, Playful), and accessory.',
      icon: Sliders,
    },
    {
      step: '02',
      title: 'Composite Sprite & Behavior',
      description: 'The backend engine maps your traits to specific state machine animation weights, recolors the rigged sprite sheet, and updates config.',
      icon: Layers,
    },
    {
      step: '03',
      title: 'Unzip & Run Desktop Shell',
      description: 'Download your ready-to-run package containing the transparent Electron runtime shell, sprite asset, and animation config.',
      icon: PackageCheck,
    },
  ];

  return (
    <section id="how-it-works-section" className="py-16 border-t border-slate-200/60 bg-white/60">
      <div id="how-it-works-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div id="how-it-works-header" className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-bold">
            <Zap className="w-3.5 h-3.5" />
            <span>3-Step Pipeline</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            How PetForge Works
          </h2>
          <p className="text-sm text-slate-500">
            From web generator to instant desktop companion in seconds.
          </p>
        </div>

        <div id="steps-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                id={`step-card-${idx}`}
                className="relative p-6 sm:p-8 rounded-3xl bg-white border border-slate-100 hover:border-orange-200 transition-all text-left flex flex-col justify-between group shadow-sm hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                      <Icon className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-2xl font-black text-slate-300 font-mono group-hover:text-orange-500 transition-colors">
                      {s.step}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                    {s.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    {s.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Automated Pipeline</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
