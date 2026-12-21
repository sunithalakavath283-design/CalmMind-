export type NavTab = 'today' | 'breathe' | 'situations' | 'soundscape' | 'plans';

export type FontScale = 'normal' | 'large' | 'xlarge';

export type PlanTier = 'free' | 'plus' | 'teams';

export type BreathPhaseKey = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';

export interface BreathPattern {
  id: string;
  name: string;
  tagline: string;
  science: string;
  bestFor: string;
  phases: {
    key: BreathPhaseKey;
    label: string;
    cue: string;
    seconds: number;
  }[];
  proOnly?: boolean;
}

export type SituationCategory = 'all' | 'acute' | 'work' | 'night' | 'social' | 'daily';

export interface SituationStep {
  title: string;
  instruction: string;
  durationSec: number;
  type: 'action' | 'breath' | 'reframe';
}

export interface SituationProtocol {
  id: string;
  title: string;
  category: Exclude<SituationCategory, 'all'>;
  durationLabel: string;
  intensity: 'Rapid' | 'Steady' | 'Deep';
  summary: string;
  physiologyNote: string;
  recommendedBreathId: string;
  recommendedMixId: string;
  steps: SituationStep[];
  proOnly?: boolean;
}

export type SoundChannelId =
  | 'rain'
  | 'ocean'
  | 'wind'
  | 'brown'
  | 'bowl'
  | 'alpha'
  | 'theta';

export interface SoundChannel {
  id: SoundChannelId;
  name: string;
  category: 'Nature' | 'Texture' | 'Frequency';
  subtitle: string;
  image?: string;
  proOnly?: boolean;
}

export interface SoundMixPreset {
  id: string;
  name: string;
  purpose: string;
  volumes: Record<SoundChannelId, number>;
  proOnly?: boolean;
}

export interface SavedSoundMix {
  id: string;
  name: string;
  volumes: Record<SoundChannelId, number>;
  createdAt: string;
}

export interface StressCheckIn {
  id: string;
  timestamp: string;
  stressBefore: number; // 1–10
  stressAfter?: number; // 1–10
  trigger: string;
  bodySignal: string;
  emotion: string;
  minutes: number;
  source: 'checkin' | 'breathe' | 'situation' | 'sos';
  note?: string;
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  situation: string;
  automaticThought: string;
  evidenceAgainst: string;
  balancedThought: string;
  stressBefore: number;
  stressAfter: number;
}

export interface AccessibilitySettings {
  theme: 'light' | 'dark';
  highContrast: boolean;
  fontScale: FontScale;
  reducedMotion: boolean;
  voiceGuidance: boolean;
  breathChimes: boolean;
}

export interface AppDataState {
  checkIns: StressCheckIn[];
  journals: JournalEntry[];
  savedMixes: SavedSoundMix[];
  activePlan: PlanTier;
  billingCycle: 'monthly' | 'annual';
  accessibility: AccessibilitySettings;
}
