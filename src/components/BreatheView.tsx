import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BREATH_PATTERNS } from '../data/protocols';
import {
  AccessibilitySettings,
  BreathPattern,
  PlanTier,
  StressCheckIn,
} from '../types/calmamind';
import { audioEngine, speakGuidance, stopGuidance } from '../utils/audioEngine';

interface BreatheViewProps {
  initialPatternId?: string;
  activePlan: PlanTier;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onLogSession: (entry: Omit<StressCheckIn, 'id' | 'timestamp'>) => void;
  onGoToPlans: () => void;
}

const DURATION_OPTIONS = [1, 3, 5, 10];

export function BreatheView({
  initialPatternId,
  activePlan,
  accessibility,
  onUpdateAccessibility,
  onLogSession,
  onGoToPlans,
}: BreatheViewProps) {
  const isPro = activePlan !== 'free';

  const [selectedId, setSelectedId] = useState<string>(
    initialPatternId || BREATH_PATTERNS[0].id
  );
  const [durationMin, setDurationMin] = useState<number>(3);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [cyclesDone, setCyclesDone] = useState<number>(0);
  const [phaseIdx, setPhaseIdx] = useState<number>(0);
  const [phaseElapsed, setPhaseElapsed] = useState<number>(0);
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [stressBefore, setStressBefore] = useState<number>(6);
  const [stressAfter, setStressAfter] = useState<number>(3);
  const [loggedFeedback, setLoggedFeedback] = useState<boolean>(false);

  // Custom cadence builder state (Pro)
  const [showCustom, setShowCustom] = useState<boolean>(false);
  const [customInhale, setCustomInhale] = useState<number>(4);
  const [customHoldIn, setCustomHoldIn] = useState<number>(2);
  const [customExhale, setCustomExhale] = useState<number>(6);
  const [customHoldOut, setCustomHoldOut] = useState<number>(0);

  useEffect(() => {
    if (initialPatternId) {
      setSelectedId(initialPatternId);
    }
  }, [initialPatternId]);

  const customPattern: BreathPattern = useMemo(() => {
    const phases: BreathPattern['phases'] = [
      { key: 'inhale', label: 'Inhale', cue: 'Breathe in steadily', seconds: customInhale },
    ];
    if (customHoldIn > 0) {
      phases.push({ key: 'holdIn', label: 'Hold', cue: 'Pause gently', seconds: customHoldIn });
    }
    phases.push({
      key: 'exhale',
      label: 'Exhale',
      cue: 'Slow release out',
      seconds: customExhale,
    });
    if (customHoldOut > 0) {
      phases.push({ key: 'holdOut', label: 'Rest', cue: 'Settle softly', seconds: customHoldOut });
    }
    return {
      id: 'custom',
      name: 'Custom Rhythm',
      tagline: `${customInhale}-${customHoldIn}-${customExhale}-${customHoldOut} personal cadence`,
      science: 'Tailored pace built to match your resting comfort without air hunger.',
      bestFor: 'Personalized daily breath practice',
      phases,
      proOnly: true,
    };
  }, [customInhale, customHoldIn, customExhale, customHoldOut]);

  const activePattern: BreathPattern = useMemo(() => {
    if (selectedId === 'custom') return customPattern;
    return BREATH_PATTERNS.find((p) => p.id === selectedId) ?? BREATH_PATTERNS[0];
  }, [selectedId, customPattern]);

  const locked = Boolean(activePattern.proOnly && !isPro);
  const currentPhase = activePattern.phases[phaseIdx] ?? activePattern.phases[0];
  const totalSessionSec = durationMin * 60;
  const remainingSec = Math.max(0, totalSessionSec - elapsedSec);

  const lastAnnouncedRef = useRef<string>('');

  const announcePhase = useCallback(
    (phase: BreathPattern['phases'][number]) => {
      if (accessibility.breathChimes) {
        audioEngine.playBreathChime(phase.key);
      }
      if (accessibility.voiceGuidance) {
        speakGuidance(phase.label);
      }
    },
    [accessibility.breathChimes, accessibility.voiceGuidance]
  );

  const resetSession = useCallback(() => {
    setIsRunning(false);
    setElapsedSec(0);
    setCyclesDone(0);
    setPhaseIdx(0);
    setPhaseElapsed(0);
    setIsComplete(false);
    setLoggedFeedback(false);
    lastAnnouncedRef.current = '';
    stopGuidance();
  }, []);

  const toggleRun = useCallback(() => {
    if (locked) {
      onGoToPlans();
      return;
    }
    if (isComplete) {
      resetSession();
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => {
      const next = !prev;
      if (next && elapsedSec === 0) {
        announcePhase(activePattern.phases[0]);
        lastAnnouncedRef.current = `${activePattern.id}-0-0`;
      } else if (!next) {
        stopGuidance();
      }
      return next;
    });
  }, [locked, onGoToPlans, isComplete, resetSession, elapsedSec, announcePhase, activePattern]);

  // Keyboard shortcuts: Space to start/pause, R to reset
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleRun();
      } else if (e.key === 'r' || e.key === 'R') {
        resetSession();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleRun, resetSession]);

  // High-precision 100ms ticker for smooth phase transitions
  useEffect(() => {
    if (!isRunning) return;
    const step = 0.1;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + step;
        if (next >= totalSessionSec) {
          setIsRunning(false);
          setIsComplete(true);
          if (accessibility.breathChimes) {
            audioEngine.playBreathChime('complete');
          }
          if (accessibility.voiceGuidance) {
            speakGuidance('Session complete. Notice how your body feels.');
          }
          return totalSessionSec;
        }
        return next;
      });

      setPhaseElapsed((prev) => {
        const next = prev + step;
        const target = activePattern.phases[phaseIdx]?.seconds ?? 4;
        if (next >= target) {
          const nextIdx = (phaseIdx + 1) % activePattern.phases.length;
          setPhaseIdx(nextIdx);
          if (nextIdx === 0) {
            setCyclesDone((c) => c + 1);
          }
          const phaseObj = activePattern.phases[nextIdx];
          if (phaseObj) {
            announcePhase(phaseObj);
          }
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(id);
  }, [
    isRunning,
    totalSessionSec,
    activePattern.phases,
    phaseIdx,
    announcePhase,
    accessibility.breathChimes,
    accessibility.voiceGuidance,
  ]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => stopGuidance();
  }, []);

  // Visual ring scale (compositor-only transform)
  const phaseProgress = Math.min(1, phaseElapsed / Math.max(0.5, currentPhase.seconds));
  const ringScale = useMemo(() => {
    if (accessibility.reducedMotion) return 1;
    if (!isRunning && elapsedSec === 0) return 0.78;
    const eased = 0.5 - 0.5 * Math.cos(phaseProgress * Math.PI);
    switch (currentPhase.key) {
      case 'inhale':
        return 0.68 + eased * 0.36;
      case 'holdIn':
        return 1.04;
      case 'exhale':
        return 1.04 - eased * 0.36;
      case 'holdOut':
        return 0.68;
      default:
        return 0.85;
    }
  }, [accessibility.reducedMotion, isRunning, elapsedSec, currentPhase.key, phaseProgress]);

  const formatTime = (sec: number) => {
    const s = Math.ceil(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, '0')}`;
  };

  const handleSaveCompleted = () => {
    onLogSession({
      stressBefore,
      stressAfter,
      trigger: activePattern.name,
      bodySignal: stressAfter <= stressBefore ? 'Calm and steady' : 'Shallow breath',
      emotion: stressAfter <= 4 ? 'Grounded' : 'Anxious',
      minutes: durationMin,
      source: 'breathe',
      note: `${cyclesDone} cycles of ${activePattern.name}`,
    });
    setLoggedFeedback(true);
  };

  const phaseSecLeft = Math.max(0, currentPhase.seconds - phaseElapsed);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-balance">
            Guided Breath Studio
          </h1>
          <p className="text-[var(--text-secondary)] text-base leading-relaxed">
            Paced respiration is the fastest voluntary signal to calm your autonomic nervous system. Press Space anytime to start or pause.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({ breathChimes: !accessibility.breathChimes })
            }
            className={`min-h-[40px] px-3.5 py-2 rounded-lg border text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              accessibility.breathChimes
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--text-secondary)]'
            }`}
            aria-pressed={accessibility.breathChimes}
          >
            {accessibility.breathChimes ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            Chimes
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({ voiceGuidance: !accessibility.voiceGuidance })
            }
            className={`min-h-[40px] px-3.5 py-2 rounded-lg border text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              accessibility.voiceGuidance
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--text-secondary)]'
            }`}
            aria-pressed={accessibility.voiceGuidance}
          >
            Voice cues: {accessibility.voiceGuidance ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Main 2-column studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Pattern Selector List */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-2">
            Select a protocol
          </h2>

          <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] overflow-hidden">
            {BREATH_PATTERNS.map((pattern) => {
              const isSelected = selectedId === pattern.id;
              const isLocked = Boolean(pattern.proOnly && !isPro);
              return (
                <button
                  key={pattern.id}
                  type="button"
                  onClick={() => {
                    resetSession();
                    setSelectedId(pattern.id);
                    setShowCustom(false);
                  }}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-soft)]'
                      : 'hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {pattern.name}
                        </span>
                        {isLocked && (
                          <Lock
                            className="w-3.5 h-3.5 text-[var(--text-secondary)]"
                            aria-label="Included in CalmaMind+"
                          />
                        )}
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">
                        {pattern.tagline}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                        {pattern.phases.map((p) => `${p.seconds}s`).join(' · ')}
                      </p>
                    </div>
                    {isLocked && (
                      <span className="text-xs font-medium text-[var(--accent-primary)] whitespace-nowrap shrink-0">
                        Plus
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Custom cadence row */}
            <button
              type="button"
              onClick={() => {
                resetSession();
                setSelectedId('custom');
                setShowCustom(true);
              }}
              className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                selectedId === 'custom'
                  ? 'bg-[var(--accent-soft)]'
                  : 'hover:bg-[var(--surface-muted)]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[var(--accent-primary)]" />
                    <span className="font-semibold text-[var(--text-primary)]">
                      Build Custom Rhythm
                    </span>
                    {!isPro && (
                      <Lock
                        className="w-3.5 h-3.5 text-[var(--text-secondary)]"
                        aria-label="Included in CalmaMind+"
                      />
                    )}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Set exact inhale, hold, exhale, and rest counts.
                  </p>
                </div>
                {!isPro && (
                  <span className="text-xs font-medium text-[var(--accent-primary)] whitespace-nowrap shrink-0">
                    Plus
                  </span>
                )}
              </div>
            </button>
          </div>

          {showCustom && selectedId === 'custom' && (
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Custom cadence (seconds)
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Inhale', value: customInhale, set: setCustomInhale, min: 2, max: 10 },
                  { label: 'Hold in', value: customHoldIn, set: setCustomHoldIn, min: 0, max: 10 },
                  { label: 'Exhale', value: customExhale, set: setCustomExhale, min: 2, max: 12 },
                  { label: 'Rest out', value: customHoldOut, set: setCustomHoldOut, min: 0, max: 8 },
                ].map((ctrl) => (
                  <label key={ctrl.label} className="block space-y-1.5">
                    <span className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>{ctrl.label}</span>
                      <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
                        {ctrl.value}s
                      </span>
                    </span>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      step={1}
                      value={ctrl.value}
                      onChange={(e) => ctrl.set(Number(e.target.value))}
                      className="calm-slider w-full"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Rationale block */}
          <div className="pt-2 space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            <p>
              <strong className="text-[var(--text-primary)] font-medium">Why it works: </strong>
              {activePattern.science}
            </p>
            <p className="text-xs">
              Best for: {activePattern.bestFor}
            </p>
          </div>
        </div>

        {/* Breathing Visualizer Stage */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 sm:p-10 flex flex-col items-center justify-between min-h-[500px]">
          {/* Duration Segmented Control */}
          <div className="w-full flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-muted)]">
              {DURATION_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    resetSession();
                    setDurationMin(m);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium font-mono tabular-nums transition-colors cursor-pointer ${
                    durationMin === m
                      ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <div className="text-xs text-[var(--text-secondary)] font-mono tabular-nums flex items-center gap-2">
              <span>{formatTime(remainingSec)} remaining</span>
              <span aria-hidden="true">·</span>
              <span>{cyclesDone} cycles</span>
            </div>
          </div>

          {/* Interactive Botanical Breathing Orb */}
          <div className="my-8 relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            {/* Static subtle guide ring */}
            <div
              aria-hidden="true"
              className="absolute inset-2 rounded-full border border-dashed border-[var(--border-hairline)]"
            />
            {/* Expanding compositor-only ring */}
            <div
              aria-hidden="true"
              className="absolute inset-6 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-primary)]/30 will-change-transform"
              style={{
                transform: `scale(${ringScale})`,
                transition: accessibility.reducedMotion
                  ? 'none'
                  : 'transform 140ms linear',
              }}
            />
            {/* Core subtle circle */}
            <div
              aria-hidden="true"
              className="absolute inset-14 rounded-full bg-[var(--accent-primary)]/12 will-change-transform"
              style={{
                transform: `scale(${0.92 + (ringScale - 0.8) * 0.45})`,
                transition: accessibility.reducedMotion
                  ? 'none'
                  : 'transform 140ms linear',
              }}
            />

            {/* Phase readout (live region polite for screen readers) */}
            <div
              className="relative z-10 text-center px-4 select-none"
              aria-live="polite"
            >
              <p className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
                {isComplete ? 'Complete' : isRunning ? currentPhase.label : 'Ready'}
              </p>
              <p className="mt-1 font-mono tabular-nums text-lg text-[var(--accent-primary)] font-medium">
                {isComplete
                  ? `${durationMin} min`
                  : isRunning
                  ? `${Math.max(1, Math.ceil(phaseSecLeft))}s`
                  : `${activePattern.phases.reduce((a, p) => a + p.seconds, 0)}s cycle`}
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)] max-w-[190px] mx-auto">
                {isComplete
                  ? 'Take a moment to notice any shift in tension.'
                  : isRunning
                  ? currentPhase.cue
                  : locked
                  ? 'Available with CalmaMind+'
                  : activePattern.tagline}
              </p>
            </div>
          </div>

          {/* Completion delta capture */}
          {isComplete ? (
            <div className="w-full max-w-md space-y-4 pt-2 border-t border-[var(--border-hairline)]">
              {loggedFeedback ? (
                <div className="flex flex-col items-center gap-3 py-3 text-center">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-primary)]">
                    <Check className="w-4 h-4" />
                    Saved to your stress trend history
                  </span>
                  <button
                    type="button"
                    onClick={resetSession}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-hairline)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    Start Another Session
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm font-medium text-[var(--text-primary)] text-center">
                    Log how your stress shifted
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="space-y-1">
                      <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                        <span>Before</span>
                        <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                          {stressBefore}/10
                        </span>
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={stressBefore}
                        onChange={(e) => setStressBefore(Number(e.target.value))}
                        className="calm-slider w-full"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                        <span>After</span>
                        <span className="font-mono tabular-nums font-medium text-[var(--accent-primary)]">
                          {stressAfter}/10
                        </span>
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={stressAfter}
                        onChange={(e) => setStressAfter(Number(e.target.value))}
                        className="calm-slider w-full"
                      />
                    </label>
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleSaveCompleted}
                      className="min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
                    >
                      Save Session Result
                    </button>
                    <button
                      type="button"
                      onClick={resetSession}
                      className="min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-4">
              {/* Phase sequence indicator (clean unboxed text) */}
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--text-secondary)]">
                {activePattern.phases.map((p, idx) => (
                  <span
                    key={`${p.key}-${idx}`}
                    className={`font-mono tabular-nums ${
                      isRunning && idx === phaseIdx
                        ? 'text-[var(--accent-primary)] font-semibold underline underline-offset-4'
                        : ''
                    }`}
                  >
                    {p.label} {p.seconds}s
                  </span>
                ))}
              </div>

              {/* Primary Play / Reset controls */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleRun}
                  className="min-h-[48px] px-7 py-3 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  {locked ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Unlock with CalmaMind+
                    </>
                  ) : isRunning ? (
                    <>
                      <Pause className="w-4 h-4" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      {elapsedSec > 0 ? 'Resume' : 'Start Breathing'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={resetSession}
                  aria-label="Reset session"
                  className="min-h-[48px] min-w-[48px] rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
