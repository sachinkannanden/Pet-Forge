import React, { useState } from 'react';
import { X, Database, Copy, Check, ShieldCheck, FolderTree, Info, HardDrive } from 'lucide-react';
import { SQL_SCHEMA_STRING } from '../lib/mockData';
import { isSupabaseConfigured } from '../lib/supabase';

interface SupabaseSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseSetupModal: React.FC<SupabaseSetupModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA_STRING);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="supabase-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div id="supabase-modal-container" className="w-full max-w-3xl bg-white border border-slate-100 rounded-[32px] p-6 sm:p-8 shadow-2xl text-left space-y-6 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                Supabase Backend & Storage Setup
              </h3>
              <p className="text-xs text-slate-500">
                SQL schema, Row Level Security, and Storage Buckets guide
              </p>
            </div>
          </div>

          <button
            id="close-supabase-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Connection Status Banner */}
        <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
          isSupabaseConfigured
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-orange-50 border-orange-200 text-orange-800'
        }`}>
          <div className="flex items-center gap-3">
            <span className={`w-3 h-3 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'}`} />
            <div>
              <div className="text-xs font-bold text-slate-900">
                {isSupabaseConfigured ? 'Supabase Credentials Detected' : 'Supabase Environment Pending Setup'}
              </div>
              <p className="text-[11px] text-slate-600">
                {isSupabaseConfigured
                  ? 'Client is connected using VITE_SUPABASE_URL and anon key.'
                  : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your env variables.'}
              </p>
            </div>
          </div>
        </div>

        {/* 1. Storage Buckets Grid */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FolderTree className="w-4 h-4 text-orange-500" />
            Required Private Storage Buckets
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="font-mono font-bold text-orange-600">pet-parts</span>
              <p className="text-[11px] text-slate-500">Private master library for rigged sprite layer PNGs.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="font-mono font-bold text-orange-600">pet-shell-template</span>
              <p className="text-[11px] text-slate-500">Pre-built Electron runtime zip template file.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="font-mono font-bold text-emerald-600">generated-pets</span>
              <p className="text-[11px] text-slate-500">Final downloadable desktop companion archives.</p>
            </div>
          </div>
        </div>

        {/* 2. SQL Schema Editor Script */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              SQL Migration Script (`pet_specs` + RLS)
            </h4>
            <button
              id="copy-sql-script-btn"
              onClick={handleCopySql}
              className="px-3 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              {copied ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied SQL' : 'Copy SQL Script'}</span>
            </button>
          </div>

          <pre className="text-[11px] font-mono bg-slate-50 p-4 rounded-2xl border border-slate-200 text-slate-800 max-h-60 overflow-y-auto leading-relaxed">
{SQL_SCHEMA_STRING}
          </pre>
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Close Window
          </button>
        </div>

      </div>
    </div>
  );
};
