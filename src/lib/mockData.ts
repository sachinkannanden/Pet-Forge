import { Palette, Trait, Accessory, PetSpec, AnimationConfig } from '../types';

export interface PaletteOption {
  id: Palette;
  name: string;
  bgHex: string;
  borderHex: string;
  accentHex: string;
  description: string;
}

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: 'orange',
    name: 'Orange Tabby',
    bgHex: '#f97316',
    borderHex: '#ea580c',
    accentHex: '#fef3c7',
    description: 'Warm citrus fur with subtle stripes and golden eyes.',
  },
  {
    id: 'black',
    name: 'Midnight Black',
    bgHex: '#1f2937',
    borderHex: '#111827',
    accentHex: '#38bdf8',
    description: 'Sleek dark coat with glowing cyan eyes and mysterious aura.',
  },
  {
    id: 'white',
    name: 'Snow White',
    bgHex: '#f8fafc',
    borderHex: '#cbd5e1',
    accentHex: '#f43f5e',
    description: 'Fluffy cloud-like coat with soft pink ears and paw pads.',
  },
  {
    id: 'gray',
    name: 'Smokey Gray',
    bgHex: '#64748b',
    borderHex: '#475569',
    accentHex: '#a855f7',
    description: 'Cool charcoal tone with silver sheen and amethyst gaze.',
  },
  {
    id: 'calico',
    name: 'Calico Patch',
    bgHex: '#d97706',
    borderHex: '#78350f',
    accentHex: '#1e293b',
    description: 'Charming blend of cream, ginger, and onyx patches.',
  },
];

export interface TraitOption {
  id: Trait;
  name: string;
  emoji: string;
  description: string;
  effectText: string;
}

export const TRAIT_OPTIONS: TraitOption[] = [
  {
    id: 'sleepy',
    name: 'Sleepy',
    emoji: '😴',
    description: 'Loves curling up on your taskbar for long naps.',
    effectText: 'Doubles sleep weight & extends nap durations.',
  },
  {
    id: 'curious',
    name: 'Curious',
    emoji: '🔍',
    description: 'Constantly inspects cursor movements and active windows.',
    effectText: 'Increases walk & sit frequency around screen edges.',
  },
  {
    id: 'grumpy',
    name: 'Grumpy',
    emoji: '😼',
    description: 'Gives side-eyes and demands extra pokes before cheering up.',
    effectText: 'Shortens sit animations & adds dramatic side-glances.',
  },
  {
    id: 'playful',
    name: 'Playful',
    emoji: '🎾',
    description: 'Energetic zoomies, high-fps stretches, and quick reactions.',
    effectText: 'Doubles walk & stretch weights with higher fps.',
  },
];

export interface AccessoryOption {
  id: Accessory;
  name: string;
  emoji: string;
  description: string;
}

export const ACCESSORY_OPTIONS: AccessoryOption[] = [
  { id: 'none', name: 'None', emoji: '✨', description: 'Pure, unadorned fur coat.' },
  { id: 'bow', name: 'Red Ribbon Bow', emoji: '🎀', description: 'Cute silk bow tied right near the ears.' },
  { id: 'collar', name: 'Gold Bell Collar', emoji: '🔔', description: 'Classic collar with a soft jingle bell.' },
  { id: 'hat', name: 'Mini Top Hat', emoji: '🎩', description: 'A tiny dapper hat for classy desktop companionship.' },
];

export function calculateAnimationConfig(spec: PetSpec): AnimationConfig {
  let sitWeight = 3;
  let sleepWeight = 5;
  let stretchWeight = 2;
  let walkWeight = 3;

  if (spec.traits.includes('sleepy')) {
    sleepWeight *= 2.5;
    walkWeight *= 0.7;
  }
  if (spec.traits.includes('playful')) {
    walkWeight *= 2.2;
    stretchWeight *= 2.0;
    sleepWeight *= 0.5;
  }
  if (spec.traits.includes('curious')) {
    sitWeight *= 1.8;
    walkWeight *= 1.5;
  }
  if (spec.traits.includes('grumpy')) {
    sitWeight *= 1.5;
    stretchWeight *= 1.2;
  }

  return {
    spriteSheet: `${spec.species}-${spec.palette}.png`,
    frameSize: { width: 64, height: 64 },
    animations: {
      idle: { row: 0, frames: 4, fps: 4, loop: true },
      walk: { row: 1, frames: 6, fps: spec.traits.includes('playful') ? 10 : 8, loop: true },
      sit: { row: 2, frames: 3, fps: 3, loop: false },
      sleep: { row: 3, frames: 2, fps: 1, loop: true },
      stretch: { row: 4, frames: 5, fps: 6, loop: false },
      poke_reaction: { row: 5, frames: 4, fps: 12, loop: false },
    },
    idleBehavior: {
      defaultState: 'idle',
      transitions: [
        { to: 'sit', weight: Math.round(sitWeight) },
        { to: 'sleep', weight: Math.round(sleepWeight) },
        { to: 'stretch', weight: Math.round(stretchWeight) },
        { to: 'walk', weight: Math.round(walkWeight) },
      ],
      minSecondsBetweenTransitions: spec.traits.includes('playful') ? 4 : 8,
      maxSecondsBetweenTransitions: spec.traits.includes('sleepy') ? 30 : 20,
    },
    interactions: {
      click: { playAnimation: 'poke_reaction', thenReturnTo: 'idle' },
      hover: { playAnimation: 'poke_reaction', thenReturnTo: 'idle' },
      drag: { behavior: 'followCursor' },
    },
  };
}

export const SQL_SCHEMA_STRING = `-- PetForge Supabase Schema setup
-- Execute this script in your Supabase SQL Editor

-- 1. Create pet_specs table
create table if not exists pet_specs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) null,  -- null for anonymous pet generation
  species text not null,                         -- e.g. 'cat'
  palette text not null,                          -- e.g. 'orange'
  traits text[] not null default '{}',            -- e.g. ['sleepy','curious']
  accessory text null,                            -- e.g. 'bow'
  spec_json jsonb not null,                       -- full structured Pet Spec JSON
  download_url text null,                         -- downloadable package link
  created_at timestamptz not null default now()
);

-- 2. Index for fast user query lookups
create index if not exists idx_pet_specs_user_id on pet_specs(user_id);
create index if not exists idx_pet_specs_created_at on pet_specs(created_at desc);

-- 3. Enable Row Level Security (RLS)
alter table pet_specs enable row level security;

-- 4. RLS Policy: Anyone can insert a pet spec (allows anonymous MVP generation)
drop policy if exists "Anyone can insert a pet spec" on pet_specs;
create policy "Anyone can insert a pet spec"
  on pet_specs for insert
  with check (true);

-- 5. RLS Policy: Users can view their own specs
drop policy if exists "Users can view their own pet specs" on pet_specs;
create policy "Users can view their own pet specs"
  on pet_specs for select
  using (auth.uid() = user_id);

-- Note on Storage Buckets:
-- Please create three private buckets in Supabase Storage UI:
-- 1) 'pet-parts' (Private)
-- 2) 'pet-shell-template' (Private)
-- 3) 'generated-pets' (Private, signed URLs)
`;
