export type Species = 'cat';

export type Palette = 'orange' | 'black' | 'white' | 'gray' | 'calico';

export type Trait = 'sleepy' | 'curious' | 'grumpy' | 'playful';

export type Accessory = 'none' | 'bow' | 'collar' | 'hat';

export interface PetSpec {
  species: Species;
  palette: Palette;
  traits: Trait[];
  accessory: Accessory;
}

export interface GeneratePetResponse {
  downloadUrl: string;
  specId: string;
  petSpec: PetSpec;
  createdAt: string;
  message?: string;
  savedToSupabase?: boolean;
}

export interface PetSpecRecord {
  id: string;
  user_id?: string | null;
  species: Species;
  palette: Palette;
  traits: Trait[];
  accessory: Accessory;
  spec_json: PetSpec;
  download_url?: string | null;
  created_at: string;
}

export type AnimationState = 'idle' | 'walk' | 'sit' | 'sleep' | 'stretch' | 'poke_reaction';

export interface AnimationDefinition {
  row: number;
  frames: number;
  fps: number;
  loop: boolean;
}

export interface TransitionWeight {
  to: AnimationState;
  weight: number;
}

export interface AnimationConfig {
  spriteSheet: string;
  frameSize: { width: number; height: number };
  animations: Record<AnimationState, AnimationDefinition>;
  idleBehavior: {
    defaultState: AnimationState;
    transitions: TransitionWeight[];
    minSecondsBetweenTransitions: number;
    maxSecondsBetweenTransitions: number;
  };
  interactions: {
    click: { playAnimation: AnimationState; thenReturnTo: AnimationState };
    hover: { playAnimation: AnimationState; thenReturnTo: AnimationState };
    drag: { behavior: string };
  };
}
