import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PetSpecRecord, PetSpec } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('your-supabase-project'));

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const LOCAL_PETS_KEY = 'petforge_saved_specs_v1';

export function getLocalPets(): PetSpecRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_PETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Error reading local pets:', err);
    return [];
  }
}

export function saveLocalPet(record: PetSpecRecord): void {
  try {
    const existing = getLocalPets();
    const updated = [record, ...existing.filter((p) => p.id !== record.id)];
    localStorage.setItem(LOCAL_PETS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving local pet:', err);
  }
}

export async function fetchUserPetSpecs(): Promise<PetSpecRecord[]> {
  if (supabase) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data, error } = await supabase
          .from('pet_specs')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          return data as PetSpecRecord[];
        }
      }
    } catch (err) {
      console.warn('Supabase fetch failed, using local storage fallback:', err);
    }
  }

  return getLocalPets();
}

export function saveLocalPetRecord(spec: PetSpec, downloadUrl: string, specId?: string): PetSpecRecord {
  const newRecord: PetSpecRecord = {
    id: specId || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'pet_' + Date.now()),
    user_id: null,
    species: spec.species,
    palette: spec.palette,
    traits: spec.traits,
    accessory: spec.accessory,
    spec_json: spec,
    download_url: downloadUrl,
    created_at: new Date().toISOString(),
  };

  saveLocalPet(newRecord);
  return newRecord;
}
