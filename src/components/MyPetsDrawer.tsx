import React from 'react';
import { X, History, Trash2, Cat, Download, Sparkles } from 'lucide-react';
import { PetSpecRecord } from '../types';
import { PetCanvasPreview } from './PetCanvasPreview';

interface MyPetsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedPets: PetSpecRecord[];
  onSelectPet: (record: PetSpecRecord) => void;
  onClearPets: () => void;
}

export const MyPetsDrawer: React.FC<MyPetsDrawerProps> = ({
  isOpen,
  onClose,
  savedPets,
  onSelectPet,
  onClearPets,
}) => {
  if (!isOpen) return null;

  return (
    <div id="my-pets-drawer-overlay" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end transition-opacity">
      <div id="my-pets-drawer-container" className="w-full max-w-md bg-white border-l border-slate-100 h-full flex flex-col shadow-2xl">
        
        {/* Header */}
        <div id="drawer-header" className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">My Forged Companions</h3>
              <p className="text-xs text-slate-500">{savedPets.length} Saved Specs</p>
            </div>
          </div>

          <button
            id="close-my-pets-drawer-btn"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content List */}
        <div id="drawer-content-list" className="flex-1 overflow-y-auto p-4 space-y-4">
          {savedPets.length === 0 ? (
            <div id="empty-pets-notice" className="text-center py-12 px-4 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 mx-auto flex items-center justify-center text-slate-400">
                <Cat className="w-6 h-6" />
              </div>
              <p className="text-sm font-extrabold text-slate-800">No Generated Pets Yet</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Use the generator form to customize your cat companion and save specs to your library!
              </p>
            </div>
          ) : (
            savedPets.map((pet) => (
              <div
                key={pet.id}
                id={`saved-pet-item-${pet.id}`}
                className="p-4 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-all flex flex-col sm:flex-row items-center gap-4 text-left shadow-sm"
              >
                <div className="shrink-0 bg-white p-2 rounded-2xl border border-slate-100">
                  <PetCanvasPreview
                    palette={pet.palette}
                    accessory={pet.accessory}
                    traits={pet.traits}
                    width={100}
                    height={100}
                    showDesktopFrame={false}
                  />
                </div>

                <div className="flex-1 space-y-1.5 w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900 capitalize">
                      {pet.palette} Cat
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(pet.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {pet.traits.map((t) => (
                      <span key={t} className="text-[10px] font-bold bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full border border-orange-200 capitalize">
                        {t}
                      </span>
                    ))}
                    {pet.accessory !== 'none' && (
                      <span className="text-[10px] font-bold bg-sky-50 text-sky-700 px-2 py-0.5 rounded-full border border-sky-200 capitalize">
                        {pet.accessory}
                      </span>
                    )}
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => {
                        onSelectPet(pet);
                        onClose();
                      }}
                      className="px-3 py-1.5 text-[11px] font-bold bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors flex items-center gap-1 cursor-pointer shadow-sm"
                    >
                      <Sparkles className="w-3 h-3" /> View Spec
                    </button>
                    {pet.download_url && (
                      <a
                        href={pet.download_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-slate-500 hover:text-slate-900 bg-white rounded-xl border border-slate-200 transition-colors shadow-sm"
                        title="Download package"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {savedPets.length > 0 && (
          <div id="drawer-footer" className="p-4 border-t border-slate-100 flex items-center justify-between">
            <button
              id="clear-saved-pets-btn"
              onClick={onClearPets}
              className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Local Library</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-bold bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
