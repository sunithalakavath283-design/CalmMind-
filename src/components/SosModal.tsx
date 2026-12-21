import { useEffect, useState } from 'react';
import { Check, Volume2, VolumeX, X } from 'lucide-react';
import { ZERO_VOLUMES } from '../data/protocols';
import { AccessibilitySettings, StressCheckIn } from '../types/calmamind';
import { audioEngine, speakGuidance, stopGuidance } from '../utils/audioEngine';

interface SosModalProps {
  open: boolean;
  accessibility: AccessibilitySettings;
  onClose: () => void;
  onComplete: (entry: Omit<StressCheckIn, 'id' | 'timestamp'>) => void;
}

const GROUNDING_STEPS = [
  'Notice 5 things you can see around you',
  'Feel 4 solid textures touching your skin',
  'Listen for 3 distant or quiet sounds',
  'Identify 2 neutral scents in the air',
  'Take 1 slow sip of water or swallow calmly',
];

const SIGH_SEQUENCE = [
  { label: 'Inhale gently', sec: 3, hint: 'Nose breath filling the chest' },
  { label: 'Second short sip', sec: 1, hint: 'Top up lungs lightly' },
  { label: 'Long soft exhale', sec: 6, hint: 'Release slowly through parted lips' },
];

export function SosModal({ open, accessibility, onClose, onComplete }: SosModalProps) {
  const [step, setStep] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);
  const [checkedGrounding, setCheckedGrounding] = useState<boolean[]>(
    () => GROUNDING_STEPS.map(() => false)
  );
  const [playRain, setPlayRain] = useState<boolean>(false);
  const [stressBefore, setStressBefore] = useState<number>(8);
  const [stressAfter, setStressAfter] = useState<number>(4);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Reset on open
  useEffect(() => {
    if (!open) {
      if (playRain) {
        audioEngine.stopAll();
        setPlayRain(false);
      }
      stopGuidance();
      return;
    }
    setStep(0);
    setElapsed(0);
    setCheckedGrounding(GROUNDING_STEPS.map(() => false));
  }, [open]);

  // Breathing timer inside SOS reset
  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 0.25);
    }, 250);
    return () => window.clearInterval(timer);
  }, [open]);

  // Phase calculation
  const cycleSec = 10;
  const inCycle = elapsed % cycleSec;
  const phaseIndex = inCycle < 3 ? 0 : inCycle < 4 ? 1 : 2;
  const activePhase = SIGH_SEQUENCE[phaseIndex];

  useEffect(() => {
    if (!open) return;
    if (step !== phaseIndex) {
      setStep(phaseIndex);
      if (accessibility.voiceGuidance) {
        speakGuidance(SIGH_SEQUENCE[phaseIndex].label);
      }
    }
  }, [phaseIndex, step, open, accessibility.voiceGuidance]);

  // Toggle optional calming rain
  useEffect(() => {
    if (!open) return;
    if (playRain) {
      audioEngine.syncMix({ ...ZERO_VOLUMES, rain: 0.45, brown: 0.2 }, true);
    } else {
      audioEngine.stopAll();
    }
  }, [playRain, open]);

  if (!open) return null;

  const orbScale = accessibility.reducedMotion
    ? 1
    : phaseIndex === 0
    ? 0.96
    : phaseIndex === 1
    ? 1.08
    : 0.78;

  const handleFinish = () => {
    onComplete({
      stressBefore,
      stressAfter,
      trigger: 'Acute stress spike',
      bodySignal: 'Racing chest',
      emotion: stressAfter <= 5 ? 'Grounded' : 'Anxious',
      minutes: 2,
      source: 'sos',
      note: 'Completed 90-second SOS physiological reset',
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 sm:p-8 my-auto space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="sos-title" className="font-display text-2xl sm:text-3xl font-medium">
              90-Second Stress Reset
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              You are safe right now. Follow the gentle double-inhale sigh while grounding your senses.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPlayRain((v) => !v)}
              aria-label={playRain ? 'Stop calming rain' : 'Play calming rain'}
              className={`min-h-[40px] min-w-[40px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                playRain
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {playRain ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close SOS reset"
              className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Guided physiological sigh cue */}
        <div className="flex flex-col sm:flex-row items-center gap-6 py-4 px-5 rounded-xl bg-[var(--surface-muted)]">
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="w-24 h-24 rounded-full bg-[var(--accent-primary)]/18 border border-[var(--accent-primary)]/40 will-change-transform"
              style={{
                transform: `scale(${orbScale})`,
                transition: accessibility.reducedMotion
                  ? 'none'
                  : 'transform 1.1s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
            <span className="absolute font-mono tabular-nums text-xs font-semibold text-[var(--accent-primary)]">
              {Math.floor(elapsed)}s
            </span>
          </div>

          <div className="text-center sm:text-left space-y-1">
            <p className="font-display text-2xl font-medium text-[var(--text-primary)]" aria-live="polite">
              {activePhase.label}
            </p>
            <p className="text-sm text-[var(--text-secondary)]">{activePhase.hint}</p>
            <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)] pt-1">
              3s inhale · 1s top up · 6s exhale
            </p>
          </div>
        </div>

        {/* Interactive 5-4-3-2-1 checklist */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Sensory grounding checklist
          </h3>
          <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-xl overflow-hidden">
            {GROUNDING_STEPS.map((label, idx) => {
              const checked = checkedGrounding[idx];
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() =>
                    setCheckedGrounding((prev) =>
                      prev.map((val, i) => (i === idx ? !val : val))
                    )
                  }
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white dark:text-[#081210]'
                        : 'border-[var(--border-hairline)]'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span className={checked ? 'line-through opacity-75' : ''}>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Log recovery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <label className="space-y-1">
            <span className="flex justify-between text-xs text-[var(--text-secondary)]">
              <span>Stress when opened</span>
              <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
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
              <span>Stress right now</span>
              <span className="font-mono tabular-nums text-[var(--accent-primary)] font-medium">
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
          <p className="text-xs text-[var(--text-secondary)]">
            If you are in an acute medical or safety emergency, contact your local emergency line.
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="min-h-[42px] px-5 py-2 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
            >
              Log Calm Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
