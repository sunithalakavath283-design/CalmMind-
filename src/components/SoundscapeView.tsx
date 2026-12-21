import { useEffect, useState } from 'react';
import {
  Bookmark,
  Headphones,
  Lock,
  Pause,
  Play,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SOUND_CHANNELS, SOUND_PRESETS, ZERO_VOLUMES } from '../data/protocols';
import {
  PlanTier,
  SavedSoundMix,
  SoundChannelId,
} from '../types/calmamind';
import { audioEngine } from '../utils/audioEngine';

interface SoundscapeViewProps {
  activePlan: PlanTier;
  initialMixId?: string | null;
  savedMixes: SavedSoundMix[];
  onSaveMix: (mix: Omit<SavedSoundMix, 'id' | 'createdAt'>) => void;
  onDeleteMix: (id: string) => void;
  onGoToPlans: () => void;
}

const SLEEP_OPTIONS = [0, 15, 30, 60];

export function SoundscapeView({
  activePlan,
  initialMixId,
  savedMixes,
  onSaveMix,
  onDeleteMix,
  onGoToPlans,
}: SoundscapeViewProps) {
  const isPro = activePlan !== 'free';

  const [volumes, setVolumes] = useState<Record<SoundChannelId, number>>({
    ...ZERO_VOLUMES,
    rain: 0.55,
    brown: 0.2,
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [masterVol, setMasterVol] = useState<number>(0.75);
  const [muted, setMuted] = useState<boolean>(false);
  const [sleepMin, setSleepMin] = useState<number>(0);
  const [newMixName, setNewMixName] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activePresetId, setActivePresetId] = useState<string | null>('quiet-rain');

  useEffect(() => {
    if (!initialMixId) return;
    const preset = SOUND_PRESETS.find((p) => p.id === initialMixId);
    if (!preset) return;
    if (preset.proOnly && !isPro) return;
    setVolumes({ ...preset.volumes });
    setActivePresetId(preset.id);
    setIsPlaying(true);
  }, [initialMixId, isPro]);

  useEffect(() => {
    audioEngine.setMasterVolume(masterVol);
  }, [masterVol]);

  useEffect(() => {
    audioEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    audioEngine.syncMix(volumes, isPlaying);
  }, [volumes, isPlaying]);

  useEffect(() => {
    if (isPlaying && sleepMin > 0) {
      audioEngine.scheduleFadeOut(sleepMin, () => {
        setIsPlaying(false);
        setSleepMin(0);
      });
    } else {
      audioEngine.clearFadeOut();
    }
  }, [isPlaying, sleepMin]);

  const activeLayerCount = Object.values(volumes).filter((v) => v > 0.01).length;

  const applyPreset = (id: string, targetVols: Record<SoundChannelId, number>, proOnly?: boolean) => {
    if (proOnly && !isPro) {
      onGoToPlans();
      return;
    }
    setVolumes({ ...targetVols });
    setActivePresetId(id);
    setIsPlaying(true);
  };

  const handleChannelChange = (id: SoundChannelId, val: number, proOnly?: boolean) => {
    if (proOnly && !isPro) {
      onGoToPlans();
      return;
    }
    setActivePresetId(null);
    setVolumes((prev) => ({ ...prev, [id]: val }));
    if (val > 0 && !isPlaying) {
      setIsPlaying(true);
    }
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMixName.trim() || activeLayerCount === 0) return;
    onSaveMix({ name: newMixName.trim(), volumes: { ...volumes } });
    setNewMixName('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header + Master Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-balance">
            Live Ambient Soundscape Mixer
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Layer rain, coastal tides, alpine wind, warm brown noise, and stereo binaural tones—synthesized directly in your browser with zero buffering.
          </p>
        </div>

        {/* Master Playback Deck */}
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 flex flex-wrap items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="min-h-[44px] px-5 py-2 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? 'Pause Mix' : 'Play Mix'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute master volume' : 'Mute master volume'}
              className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : masterVol}
              onChange={(e) => {
                setMuted(false);
                setMasterVol(Number(e.target.value));
              }}
              aria-label="Master volume"
              className="calm-slider w-24"
            />
          </div>

          <div className="flex items-center gap-1.5 pl-1">
            <Timer className="w-4 h-4 text-[var(--text-secondary)]" />
            <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[var(--surface-muted)]">
              {SLEEP_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSleepMin(m)}
                  className={`px-2 py-1 rounded text-xs font-mono tabular-nums cursor-pointer ${
                    sleepMin === m
                      ? 'bg-[var(--surface-card)] text-[var(--text-primary)] font-medium'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m === 0 ? 'Off' : `${m}m`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Curated Presets Strip */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)]">
            Curated environments
          </h2>
          <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
            {activeLayerCount} active {activeLayerCount === 1 ? 'layer' : 'layers'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SOUND_PRESETS.map((preset) => {
            const locked = Boolean(preset.proOnly && !isPro);
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id, preset.volumes, preset.proOnly)}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {preset.name}
                  </span>
                  {locked && <Lock className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{preset.purpose}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Channel Cards Grid (3 photo nature cards + 4 clean acoustic cards) */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SOUND_CHANNELS.map((ch) => {
          const val = volumes[ch.id] ?? 0;
          const locked = Boolean(ch.proOnly && !isPro);
          const showImg = Boolean(ch.image && !failedImages[ch.id]);

          return (
            <div
              key={ch.id}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between bg-[var(--surface-card)] transition-colors ${
                val > 0.01 && !locked
                  ? 'border-[var(--accent-primary)]/60'
                  : 'border-[var(--border-hairline)]'
              }`}
            >
              {ch.image ? (
                <div className="relative h-40 bg-[var(--surface-muted)] overflow-hidden">
                  {showImg ? (
                    <img
                      src={ch.image}
                      alt={ch.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [ch.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#d8e6e2] to-[#b5ccc5] dark:from-[#172a25] dark:to-[#0f1c18]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-end p-4">
                    <div className="text-white">
                      <p className="text-[11px] text-white/80">{ch.category}</p>
                      <h3 className="font-display text-xl font-medium">{ch.name}</h3>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 pb-0 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[var(--text-secondary)]">{ch.category}</p>
                    <h3 className="font-display text-xl font-medium text-[var(--text-primary)] mt-0.5 flex items-center gap-2">
                      {ch.name}
                      {locked && <Lock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />}
                    </h3>
                  </div>
                  <Headphones className="w-5 h-5 text-[var(--text-secondary)] shrink-0 mt-1" />
                </div>
              )}

              <div className="p-5 space-y-4">
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {ch.subtitle}
                </p>

                {locked ? (
                  <button
                    type="button"
                    onClick={onGoToPlans}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border border-[var(--border-hairline)] text-[var(--accent-primary)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
                  >
                    Unlock with CalmaMind+
                  </button>
                ) : (
                  <label className="block space-y-1.5">
                    <span className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>Volume</span>
                      <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
                        {Math.round(val * 100)}%
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={val}
                      onChange={(e) =>
                        handleChannelChange(ch.id, Number(e.target.value), ch.proOnly)
                      }
                      aria-label={`${ch.name} volume`}
                      className="calm-slider w-full"
                    />
                  </label>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Save Custom Mix */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-medium">Save your current blend</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Store your favorite layered mixes locally for one-tap playback.
            </p>
          </div>
          <form onSubmit={handleSaveCustom} className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={newMixName}
              onChange={(e) => setNewMixName(e.target.value)}
              maxLength={40}
              placeholder="e.g. Late Reading Rain"
              className="flex-1 sm:w-56 min-h-[42px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)]"
            />
            <button
              type="submit"
              disabled={!newMixName.trim() || activeLayerCount === 0}
              className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] disabled:opacity-45 hover:bg-[var(--accent-primary-hover)] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Bookmark className="w-4 h-4" />
              Save Mix
            </button>
          </form>
        </div>

        {savedMixes.length > 0 && (
          <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
            {savedMixes.map((mix) => (
              <div
                key={mix.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{mix.name}</p>
                  <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                    {Object.entries(mix.volumes)
                      .filter(([, v]) => v > 0.01)
                      .map(([k, v]) => `${k} ${Math.round(v * 100)}%`)
                      .join(' · ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVolumes({ ...mix.volumes });
                      setActivePresetId(null);
                      setIsPlaying(true);
                    }}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-medium border border-[var(--border-hairline)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    Load & Play
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMix(mix.id)}
                    aria-label={`Delete ${mix.name}`}
                    className="min-h-[36px] min-w-[36px] rounded-lg text-[var(--text-secondary)] hover:text-red-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
