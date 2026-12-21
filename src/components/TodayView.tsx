import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Moon,
  SlidersHorizontal,
  Sun,
  Trash2,
  Wind,
} from 'lucide-react';
import {
  BODY_SIGNALS,
  EMOTION_OPTIONS,
  HERO_SANCTUARY_IMAGE,
  STRESS_TRIGGERS,
} from '../data/protocols';
import {
  AccessibilitySettings,
  JournalEntry,
  NavTab,
  StressCheckIn,
} from '../types/calmamind';
import { calculateStreak, exportCheckInsCsv } from '../utils/storage';

interface TodayViewProps {
  checkIns: StressCheckIn[];
  journals: JournalEntry[];
  accessibility: AccessibilitySettings;
  onAddCheckIn: (entry: Omit<StressCheckIn, 'id' | 'timestamp'>) => void;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'timestamp'>) => void;
  onDeleteJournal: (id: string) => void;
  onLoadSampleWeek: () => void;
  onNavigate: (tab: NavTab, options?: { breathId?: string; situationId?: string }) => void;
  onOpenSos: () => void;
  onOpenAccessibility: () => void;
  onToggleTheme: () => void;
}

export function TodayView({
  checkIns,
  journals,
  accessibility,
  onAddCheckIn,
  onAddJournal,
  onDeleteJournal,
  onLoadSampleWeek,
  onNavigate,
  onOpenSos,
  onOpenAccessibility,
  onToggleTheme,
}: TodayViewProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  // Check-in form state
  const [stressLevel, setStressLevel] = useState<number>(6);
  const [trigger, setTrigger] = useState<string>(STRESS_TRIGGERS[0]);
  const [bodySignal, setBodySignal] = useState<string>(BODY_SIGNALS[0]);
  const [emotion, setEmotion] = useState<string>(EMOTION_OPTIONS[1]);
  const [note, setNote] = useState<string>('');
  const [justSaved, setJustSaved] = useState<null | {
    stress: number;
    breathId: string;
    label: string;
  }>(null);

  // Cognitive reframe journal state
  const [showJournalForm, setShowJournalForm] = useState<boolean>(false);
  const [jSituation, setJSituation] = useState<string>('');
  const [jAutoThought, setJAutoThought] = useState<string>('');
  const [jEvidence, setJEvidence] = useState<string>('');
  const [jBalanced, setJBalanced] = useState<string>('');
  const [jBefore, setJBefore] = useState<number>(7);
  const [jAfter, setJAfter] = useState<number>(4);

  const metrics = useMemo(() => {
    const totalMinutes = checkIns.reduce((sum, c) => sum + c.minutes, 0);
    const streak = calculateStreak(checkIns);
    const shifts = checkIns
      .filter((c) => typeof c.stressAfter === 'number')
      .map((c) => c.stressBefore - (c.stressAfter as number));
    const avgShift =
      shifts.length > 0
        ? (shifts.reduce((a, b) => a + b, 0) / shifts.length).toFixed(1)
        : null;
    return {
      count: checkIns.length,
      totalMinutes,
      streak,
      avgShift,
    };
  }, [checkIns]);

  const trendPoints = useMemo(() => {
    const recent = [...checkIns]
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-8);
    return recent;
  }, [checkIns]);

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCheckIn({
      stressBefore: stressLevel,
      trigger,
      bodySignal,
      emotion,
      minutes: 2,
      source: 'checkin',
      note: note.trim() || undefined,
    });

    const recommendation =
      stressLevel >= 8
        ? { breathId: 'physiological-sigh', label: 'Start Physiological Sigh (3 min)' }
        : stressLevel >= 5
        ? { breathId: 'box-breathing', label: 'Start Box Breathing (3 min)' }
        : { breathId: '4-7-8-sleep', label: 'Try 4-7-8 Downshift' };

    setJustSaved({ stress: stressLevel, ...recommendation });
    setNote('');
  };

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jSituation.trim() || !jBalanced.trim()) return;
    onAddJournal({
      situation: jSituation.trim(),
      automaticThought: jAutoThought.trim() || 'Not specified',
      evidenceAgainst: jEvidence.trim() || 'Not specified',
      balancedThought: jBalanced.trim(),
      stressBefore: jBefore,
      stressAfter: jAfter,
    });
    setJSituation('');
    setJAutoThought('');
    setJEvidence('');
    setJBalanced('');
    setShowJournalForm(false);
  };

  // SVG chart coordinate math
  const chartW = 540;
  const chartH = 190;
  const padX = 36;
  const padY = 22;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const toX = (idx: number, total: number) =>
    total <= 1 ? padX + innerW / 2 : padX + (idx / (total - 1)) * innerW;
  const toY = (val: number) => padY + ((10 - val) / 9) * innerH;

  const beforePath = trendPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i, trendPoints.length)} ${toY(p.stressBefore)}`)
    .join(' ');

  const afterPoints = trendPoints
    .map((p, i) => ({ val: p.stressAfter, idx: i }))
    .filter((item): item is { val: number; idx: number } => typeof item.val === 'number');

  const afterPath = afterPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.idx, trendPoints.length)} ${toY(p.val)}`)
    .join(' ');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      {/* Hero Split — balanced items-stretch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
          <div className="space-y-5">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Personal calm sanctuary · Accessible anywhere
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.08] text-balance text-[var(--text-primary)]">
              Steady your mind in any stressful moment
            </h1>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
              CalmaMind brings evidence-based breathing, real-time ambient soundscapes, situational reset playbooks, and private cognitive journaling into one calm workspace that works right in your browser.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('breathe', { breathId: 'physiological-sigh' })}
                className="min-h-[46px] px-6 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wind className="w-4 h-4" />
                Start Guided Breath
              </button>
              <button
                type="button"
                onClick={() => onNavigate('situations')}
                className="min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse Situations
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Workspace utility toolbar (theme + accessibility kept out of top bar) */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {accessibility.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
              {accessibility.theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </button>

            <button
              type="button"
              onClick={onOpenAccessibility}
              className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Accessibility
            </button>

            {checkIns.length > 0 && (
              <button
                type="button"
                onClick={() => exportCheckInsCsv(checkIns)}
                className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        {/* Hero Visual */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface-muted)] min-h-[280px] lg:min-h-[380px]">
          {!heroImgError ? (
            <img
              src={HERO_SANCTUARY_IMAGE}
              alt="Minimalist timber wellness sanctuary overlooking a misty mountain lake at dawn"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#dce8e4] to-[#bfd3cc] dark:from-[#162722] dark:to-[#0f1c18] p-8 text-center">
              <span className="font-display text-2xl text-[var(--text-primary)]">
                Quiet space to exhale
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
            <p className="text-xs font-medium text-white/85 mb-1">
              Feeling overwhelmed right now?
            </p>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <p className="font-display text-2xl font-medium leading-snug max-w-sm">
                Reset your heart rate in 90 seconds with guided sighs.
              </p>
              <button
                type="button"
                onClick={onOpenSos}
                className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium bg-white text-[#14211d] hover:bg-white/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open SOS Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-column Summary Strip (full width row below hero split) */}
      <section aria-label="Progress summary" className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--border-hairline)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-hairline)]">
        <div className="py-5 px-4 sm:px-6 space-y-1">
          <p className="text-xs text-[var(--text-secondary)]">Check-ins logged</p>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            {metrics.count}
          </p>
        </div>
        <div className="py-5 px-4 sm:px-6 space-y-1">
          <p className="text-xs text-[var(--text-secondary)]">Calm minutes</p>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            {metrics.totalMinutes}
          </p>
        </div>
        <div className="py-5 px-4 sm:px-6 space-y-1">
          <p className="text-xs text-[var(--text-secondary)]">Current streak</p>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            {metrics.streak} {metrics.streak === 1 ? 'day' : 'days'}
          </p>
        </div>
        <div className="py-5 px-4 sm:px-6 space-y-1">
          <p className="text-xs text-[var(--text-secondary)]">Avg stress drop</p>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--accent-primary)]">
            {metrics.avgShift !== null ? `-${metrics.avgShift} pts` : '—'}
          </p>
        </div>
      </section>

      {/* Daily Check-in + Trend Visualization */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Check-in form */}
        <form
          onSubmit={handleCheckInSubmit}
          className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-5"
        >
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-medium">Quick stress check-in</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Naming tension lowers amygdala reactivity. Takes under 20 seconds.
            </p>
          </div>

          <label className="block space-y-2">
            <span className="flex items-center justify-between text-sm">
              <span className="font-medium text-[var(--text-primary)]">Current stress level</span>
              <span className="font-mono tabular-nums text-lg font-medium text-[var(--accent-primary)]">
                {stressLevel} / 10
              </span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={stressLevel}
              onChange={(e) => setStressLevel(Number(e.target.value))}
              className="calm-slider w-full"
            />
            <span className="flex justify-between text-xs text-[var(--text-secondary)]">
              <span>Calm</span>
              <span>Moderate</span>
              <span>High alert</span>
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Main trigger</span>
              <select
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)]"
              >
                {STRESS_TRIGGERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Body signal</span>
              <select
                value={bodySignal}
                onChange={(e) => setBodySignal(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)]"
              >
                {BODY_SIGNALS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              Closest feeling
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EMOTION_OPTIONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmotion(em)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    emotion === em
                      ? 'bg-[var(--accent-primary)] text-white dark:text-[#081210]'
                      : 'bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Optional short note
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={140}
              placeholder="What happened just before this feeling?"
              className="w-full min-h-[42px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
          >
            Save Check-In
          </button>

          {justSaved && (
            <div className="rounded-xl bg-[var(--accent-soft)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[var(--text-primary)]">
                Logged {justSaved.stress}/10. Recommended next step:
              </p>
              <button
                type="button"
                onClick={() => onNavigate('breathe', { breathId: justSaved.breathId })}
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {justSaved.label}
              </button>
            </div>
          )}
        </form>

        {/* Trend chart & recent log */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Stress trajectory</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Recent check-ins and post-session calm shifts
              </p>
            </div>

            {trendPoints.length > 0 && (
              <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-[2px] bg-[var(--text-secondary)] inline-block" />
                  Before
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-[2px] bg-[var(--accent-primary)] inline-block" />
                  After session
                </span>
              </div>
            )}
          </div>

          {trendPoints.length === 0 ? (
            <div className="rounded-xl bg-[var(--surface-muted)] p-8 sm:p-10 text-center space-y-4">
              <p className="font-display text-xl text-[var(--text-primary)]">
                Your trend chart will appear here
              </p>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                Log a stress check-in or complete a guided breathing session to track how your tension responds over time. All records stay private in this browser.
              </p>
              <button
                type="button"
                onClick={onLoadSampleWeek}
                className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--surface-canvas)] transition-colors cursor-pointer"
              >
                Preview Sample 6-Day History
              </button>
            </div>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full min-w-[340px] h-auto"
                  role="img"
                  aria-label="Stress level chart comparing before and after sessions"
                >
                  {[2, 4, 6, 8, 10].map((tick) => {
                    const y = toY(tick);
                    return (
                      <g key={tick}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={chartW - padX}
                          y2={y}
                          stroke="var(--border-hairline)"
                          strokeWidth="1"
                        />
                        <text
                          x={padX - 10}
                          y={y + 4}
                          textAnchor="end"
                          fontSize="11"
                          fill="var(--text-secondary)"
                          fontFamily="var(--font-mono)"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  {trendPoints.length > 1 && (
                    <path
                      d={beforePath}
                      fill="none"
                      stroke="var(--text-secondary)"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                  )}
                  {afterPoints.length > 1 && (
                    <path
                      d={afterPath}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="2.5"
                    />
                  )}

                  {trendPoints.map((pt, i) => (
                    <g key={pt.id}>
                      <circle
                        cx={toX(i, trendPoints.length)}
                        cy={toY(pt.stressBefore)}
                        r="4"
                        fill="var(--surface-card)"
                        stroke="var(--text-secondary)"
                        strokeWidth="2"
                      />
                      {typeof pt.stressAfter === 'number' && (
                        <circle
                          cx={toX(i, trendPoints.length)}
                          cy={toY(pt.stressAfter)}
                          r="4.5"
                          fill="var(--accent-primary)"
                        />
                      )}
                      <text
                        x={toX(i, trendPoints.length)}
                        y={chartH - 4}
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--text-secondary)"
                        fontFamily="var(--font-mono)"
                      >
                        {new Date(pt.timestamp).toLocaleDateString([], {
                          month: 'numeric',
                          day: 'numeric',
                        })}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                {[...trendPoints]
                  .reverse()
                  .slice(0, 5)
                  .map((c) => (
                    <div
                      key={c.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <div className="space-y-0.5">
                        <p className="font-medium text-[var(--text-primary)]">{c.trigger}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {new Date(c.timestamp).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          · {c.emotion} · {c.bodySignal}
                        </p>
                      </div>
                      <div className="font-mono tabular-nums text-xs font-medium text-[var(--text-primary)]">
                        {c.stressBefore}/10
                        {typeof c.stressAfter === 'number' && (
                          <span className="text-[var(--accent-primary)]">
                            {' '}
                            → {c.stressAfter}/10
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Thought Reframing Journal */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-medium">
              Cognitive Reframing Journal
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Test stressful assumptions against real facts to create calmer, more balanced thoughts you can act on.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowJournalForm((v) => !v)}
            className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showJournalForm ? 'Close Worksheet' : 'New Reframe Entry'}
          </button>
        </div>

        {showJournalForm && (
          <form
            onSubmit={handleJournalSubmit}
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Situation (just the facts)
                </span>
                <textarea
                  required
                  rows={2}
                  value={jSituation}
                  onChange={(e) => setJSituation(e.target.value)}
                  placeholder="My manager moved our review call up to tomorrow morning."
                  className="w-full p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Automatic stressful thought
                </span>
                <textarea
                  rows={2}
                  value={jAutoThought}
                  onChange={(e) => setJAutoThought(e.target.value)}
                  placeholder="I am going to fail and lose their trust."
                  className="w-full p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Evidence that softens or contradicts it
                </span>
                <textarea
                  rows={2}
                  value={jEvidence}
                  onChange={(e) => setJEvidence(e.target.value)}
                  placeholder="My last two updates went well, and schedules shift often."
                  className="w-full p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Calmer, balanced perspective
                </span>
                <textarea
                  required
                  rows={2}
                  value={jBalanced}
                  onChange={(e) => setJBalanced(e.target.value)}
                  placeholder="I can share my honest progress today and clarify priorities early."
                  className="w-full p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-sm text-[var(--text-primary)]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 max-w-md gap-5">
              <label className="space-y-1">
                <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Stress before</span>
                  <span className="font-mono tabular-nums font-medium">{jBefore}/10</span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={jBefore}
                  onChange={(e) => setJBefore(Number(e.target.value))}
                  className="calm-slider w-full"
                />
              </label>
              <label className="space-y-1">
                <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Stress after</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--accent-primary)]">
                    {jAfter}/10
                  </span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={jAfter}
                  onChange={(e) => setJAfter(Number(e.target.value))}
                  className="calm-slider w-full"
                />
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
              >
                Save Reframe
              </button>
              <button
                type="button"
                onClick={() => setShowJournalForm(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {journals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {journals.map((entry) => (
              <article
                key={entry.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                      {new Date(entry.timestamp).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      · {entry.stressBefore}/10 → {entry.stressAfter}/10
                    </p>
                    <h3 className="font-semibold text-[var(--text-primary)]">
                      {entry.situation}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteJournal(entry.id)}
                    aria-label="Delete journal entry"
                    className="min-h-[36px] min-w-[36px] rounded-lg text-[var(--text-secondary)] hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)] font-medium">Balanced view: </strong>
                  {entry.balancedThought}
                </p>
              </article>
            ))}
          </div>
        ) : (
          !showJournalForm && (
            <div className="py-6 border-t border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]">
              No reframe entries yet. Open a worksheet whenever a looping worry needs a calmer lens.
            </div>
          )
        )}
      </section>
    </div>
  );
}
