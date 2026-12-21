import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Headphones,
  Lock,
  Pause,
  Play,
  Search,
  Wind,
} from 'lucide-react';
import { SITUATION_PROTOCOLS } from '../data/protocols';
import {
  PlanTier,
  SituationCategory,
  SituationProtocol,
  StressCheckIn,
} from '../types/calmamind';

interface SituationsViewProps {
  activePlan: PlanTier;
  onStartBreath: (breathId: string) => void;
  onStartMix: (mixId: string) => void;
  onLogComplete: (entry: Omit<StressCheckIn, 'id' | 'timestamp'>) => void;
  onGoToPlans: () => void;
}

const CATEGORIES: { id: SituationCategory; label: string }[] = [
  { id: 'all', label: 'All Situations' },
  { id: 'acute', label: 'Acute' },
  { id: 'work', label: 'Work' },
  { id: 'night', label: 'Night' },
  { id: 'social', label: 'Social' },
  { id: 'daily', label: 'Daily' },
];

export function SituationsView({
  activePlan,
  onStartBreath,
  onStartMix,
  onLogComplete,
  onGoToPlans,
}: SituationsViewProps) {
  const isPro = activePlan !== 'free';
  const [category, setCategory] = useState<SituationCategory>('all');
  const [query, setQuery] = useState<string>('');
  const [selected, setSelected] = useState<SituationProtocol | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([]);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [secLeft, setSecLeft] = useState<number>(0);
  const [loggedDone, setLoggedDone] = useState<boolean>(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SITUATION_PROTOCOLS.filter((p) => {
      const catMatch = category === 'all' || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const openProtocol = (protocol: SituationProtocol) => {
    if (protocol.proOnly && !isPro) {
      onGoToPlans();
      return;
    }
    setSelected(protocol);
    setActiveStepIdx(0);
    setCompletedSteps(protocol.steps.map(() => false));
    setSecLeft(protocol.steps[0]?.durationSec ?? 30);
    setTimerRunning(false);
    setLoggedDone(false);
  };

  useEffect(() => {
    if (!timerRunning || !selected) return;
    const id = window.setInterval(() => {
      setSecLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setCompletedSteps((arr) =>
            arr.map((v, idx) => (idx === activeStepIdx ? true : v))
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, selected, activeStepIdx]);

  const selectStep = (idx: number) => {
    if (!selected) return;
    setTimerRunning(false);
    setActiveStepIdx(idx);
    setSecLeft(selected.steps[idx]?.durationSec ?? 30);
  };

  const handleCompleteProtocol = () => {
    if (!selected) return;
    const mins = Math.max(
      2,
      Math.round(selected.steps.reduce((s, st) => s + st.durationSec, 0) / 60)
    );
    onLogComplete({
      stressBefore: 7,
      stressAfter: 4,
      trigger: selected.title,
      bodySignal: 'Calm and steady',
      emotion: 'Grounded',
      minutes: mins,
      source: 'situation',
      note: `Completed situational guide: ${selected.title}`,
    });
    setLoggedDone(true);
  };

  if (selected) {
    const step = selected.steps[activeStepIdx];
    const doneCount = completedSteps.filter(Boolean).length;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <button
          type="button"
          onClick={() => {
            setTimerRunning(false);
            setSelected(null);
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          All situations
        </button>

        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
            {selected.category.charAt(0).toUpperCase() + selected.category.slice(1)} ·{' '}
            {selected.durationLabel} · {selected.intensity} reset
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-balance">
            {selected.title}
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            {selected.summary}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)] font-medium">How it helps: </strong>
            {selected.physiologyNote}
          </p>
        </div>

        {/* Paired tool launchers */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onStartBreath(selected.recommendedBreathId)}
            className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] inline-flex items-center gap-2 cursor-pointer"
          >
            <Wind className="w-4 h-4 text-[var(--accent-primary)]" />
            Launch Paired Breath
          </button>
          <button
            type="button"
            onClick={() => onStartMix(selected.recommendedMixId)}
            className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] inline-flex items-center gap-2 cursor-pointer"
          >
            <Headphones className="w-4 h-4 text-[var(--accent-primary)]" />
            Play Paired Soundscape
          </button>
        </div>

        {/* Active Step Focus Card */}
        {step && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                Step {activeStepIdx + 1} of {selected.steps.length} · {doneCount} completed
              </span>
              <span className="font-mono tabular-nums text-2xl font-medium text-[var(--accent-primary)]">
                {secLeft}s
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                {step.title}
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                {step.instruction}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] inline-flex items-center gap-2 cursor-pointer"
              >
                {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {timerRunning ? 'Pause Step Timer' : secLeft === 0 ? 'Restart Timer' : 'Start Step Timer'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setCompletedSteps((arr) =>
                    arr.map((v, i) => (i === activeStepIdx ? true : v))
                  );
                  if (activeStepIdx < selected.steps.length - 1) {
                    selectStep(activeStepIdx + 1);
                  }
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-hairline)] hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                {activeStepIdx < selected.steps.length - 1 ? 'Mark Done & Next' : 'Mark Step Done'}
              </button>
            </div>
          </div>
        )}

        {/* Step Outline */}
        <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] overflow-hidden">
          {selected.steps.map((st, idx) => {
            const done = completedSteps[idx];
            const isCurrent = idx === activeStepIdx;
            return (
              <button
                key={st.title}
                type="button"
                onClick={() => selectStep(idx)}
                className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                  isCurrent ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-muted)]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-mono tabular-nums shrink-0 ${
                      done
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white dark:text-[#081210]'
                        : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <span className="font-medium text-sm text-[var(--text-primary)]">
                    {st.title}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-xs text-[var(--text-secondary)] shrink-0">
                  {st.durationSec}s
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          {loggedDone ? (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-primary)]">
              <Check className="w-4 h-4" />
              Guide logged to your calm history
            </span>
          ) : (
            <button
              type="button"
              onClick={handleCompleteProtocol}
              className="min-h-[46px] px-6 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
            >
              Finish & Log Protocol
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-balance">
          Situational Stress Playbooks
        </h1>
        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
          Practical step-by-step protocols tailored to the exact moment you are facing—whether it is a sharp panic spike, work crunch, or sleepless night.
        </p>
      </div>

      {/* Filter & search controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-muted)] overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat.id
                  ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <label className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search situations..."
            aria-label="Search stress situations"
            className="w-full min-h-[42px] pl-9 pr-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70"
          />
        </label>
      </div>

      {/* Protocol grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-10 text-center space-y-3">
          <p className="font-display text-xl">No matching situations found</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const locked = Boolean(item.proOnly && !isPro);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openProtocol(item)}
                className="text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 flex flex-col justify-between gap-6 hover:border-[var(--accent-primary)]/50 transition-colors cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                    <span>
                      {item.category.charAt(0).toUpperCase() + item.category.slice(1)} ·{' '}
                      {item.durationLabel} · {item.intensity}
                    </span>
                    {locked && (
                      <Lock
                        className="w-3.5 h-3.5 text-[var(--accent-primary)]"
                        aria-label="Included in CalmaMind+"
                      />
                    )}
                  </div>
                  <h2 className="font-display text-xl font-medium text-[var(--text-primary)] leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="text-xs font-medium text-[var(--accent-primary)]">
                  {locked ? 'Unlock with CalmaMind+' : `Open ${item.steps.length}-step guide →`}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
