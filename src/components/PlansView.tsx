import { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { PlanTier } from '../types/calmamind';

interface PlansViewProps {
  activePlan: PlanTier;
  billingCycle: 'monthly' | 'annual';
  onChangeBilling: (cycle: 'monthly' | 'annual') => void;
  onActivatePlan: (plan: PlanTier) => void;
}

export function PlansView({
  activePlan,
  billingCycle,
  onChangeBilling,
  onActivatePlan,
}: PlansViewProps) {
  const [subTab, setSubTab] = useState<'plans' | 'revenue'>('plans');
  const [confirmTier, setConfirmTier] = useState<PlanTier | null>(null);

  // Interactive Monetization Model state
  const [freeUsers, setFreeUsers] = useState<number>(12000);
  const [convRate, setConvRate] = useState<number>(5.5);
  const [annualShare, setAnnualShare] = useState<number>(60);
  const [teamSeats, setTeamSeats] = useState<number>(140);
  const [churnPct, setChurnPct] = useState<number>(4.2);

  const revenueStats = useMemo(() => {
    const plusSubscribers = Math.round(freeUsers * (convRate / 100));
    const monthlySubs = Math.round(plusSubscribers * (1 - annualShare / 100));
    const annualSubs = plusSubscribers - monthlySubs;
    const consumerMrr = monthlySubs * 12 + annualSubs * (79 / 12);
    const b2bMrr = teamSeats * 8;
    const totalMrr = consumerMrr + b2bMrr;
    const arr = totalMrr * 12;
    const arpu = plusSubscribers > 0 ? consumerMrr / plusSubscribers : 0;
    const estLtv = churnPct > 0 ? arpu / (churnPct / 100) : 0;

    // 12-month growth curve assuming modest 6% organic expansion
    const months = Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const value = totalMrr * (0.42 + 0.58 * (m / 12));
      return { month: `M${m}`, value };
    });

    return {
      plusSubscribers,
      consumerMrr,
      b2bMrr,
      totalMrr,
      arr,
      arpu,
      estLtv,
      months,
    };
  }, [freeUsers, convRate, annualShare, teamSeats, churnPct]);

  const formatMoney = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(n);

  const plusPriceDisplay = billingCycle === 'annual' ? '$6.58' : '$12';
  const plusBilledNote =
    billingCycle === 'annual' ? '$79 billed yearly (save 45%)' : 'Billed monthly, cancel anytime';

  const handleConfirm = () => {
    if (confirmTier) {
      onActivatePlan(confirmTier);
      setConfirmTier(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-balance">
            Accessible Plans & Growth Model
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Keep core emergency calm free forever while building sustainable recurring revenue through deeper personalization, audio frequencies, and workplace licensing.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-muted)] shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('plans')}
            className={`px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              subTab === 'plans'
                ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Customer Plans
          </button>
          <button
            type="button"
            onClick={() => setSubTab('revenue')}
            className={`px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              subTab === 'revenue'
                ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Revenue Model
          </button>
        </div>
      </div>

      {subTab === 'plans' ? (
        <div className="space-y-10">
          {/* Billing Toggle + Current Plan Note */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-muted)]">
              <button
                type="button"
                onClick={() => onChangeBilling('monthly')}
                className={`px-4 py-2 rounded-md text-xs font-medium cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => onChangeBilling('annual')}
                className={`px-4 py-2 rounded-md text-xs font-medium cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Annual · Save 45%
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)]">
              Current preview plan:{' '}
              <strong className="text-[var(--text-primary)] capitalize">
                {activePlan === 'free'
                  ? 'Free Sanctuary'
                  : activePlan === 'plus'
                  ? 'CalmaMind+'
                  : 'Teams & Clinics'}
              </strong>{' '}
              (interactive preview — no real charges)
            </p>
          </div>

          {/* 3-Column Tier Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Free */}
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-7 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-[var(--text-secondary)]">For everyday calm</p>
                  <h2 className="font-display text-2xl font-medium">Free Sanctuary</h2>
                </div>
                <div className="space-y-1">
                  <p className="font-mono tabular-nums text-4xl font-medium">$0</p>
                  <p className="text-xs text-[var(--text-secondary)]">Free forever, no card needed</p>
                </div>
                <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>90-second SOS Reset always unlocked</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>3 core breathing protocols</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Rain, ocean, wind, and brown noise</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>5 core situational stress guides</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Full accessibility & check-in journal</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setConfirmTier('free')}
                disabled={activePlan === 'free'}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--surface-muted)] disabled:opacity-60 cursor-pointer disabled:cursor-default"
              >
                {activePlan === 'free' ? 'Current Plan' : 'Switch to Free'}
              </button>
            </div>

            {/* CalmaMind+ */}
            <div className="rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--surface-card)] p-7 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[var(--accent-primary)]">
                    For deep daily resilience · Most popular
                  </p>
                  <h2 className="font-display text-2xl font-medium">CalmaMind+</h2>
                </div>
                <div className="space-y-1">
                  <p className="font-mono tabular-nums text-4xl font-medium">
                    {plusPriceDisplay}
                    <span className="text-base font-sans text-[var(--text-secondary)]"> / mo</span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{plusBilledNote}</p>
                </div>
                <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Custom breathing cadence builder</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Coherent HRV & wake-up breath protocols</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Singing bowl + 10 Hz Alpha & 4 Hz Theta</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>All burnout, conflict & exam playbooks</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Unlimited saved blends & CSV reports</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setConfirmTier('plus')}
                disabled={activePlan === 'plus'}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] disabled:opacity-70 cursor-pointer disabled:cursor-default"
              >
                {activePlan === 'plus' ? 'Active Preview Plan' : 'Preview CalmaMind+ Free'}
              </button>
            </div>

            {/* Teams & Clinics */}
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-7 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-[var(--text-secondary)]">For workplaces & clinics</p>
                  <h2 className="font-display text-2xl font-medium">Teams & Clinics</h2>
                </div>
                <div className="space-y-1">
                  <p className="font-mono tabular-nums text-4xl font-medium">
                    $8
                    <span className="text-base font-sans text-[var(--text-secondary)]"> / seat</span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">Minimum 10 seats · Billed annually</p>
                </div>
                <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Everything in CalmaMind+ for every seat</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Aggregated anonymized team stress pulse</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Facilitated 5-minute meeting reset kits</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span>Dedicated onboarding & invoice billing</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setConfirmTier('teams')}
                disabled={activePlan === 'teams'}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--surface-muted)] disabled:opacity-60 cursor-pointer disabled:cursor-default"
              >
                {activePlan === 'teams' ? 'Active Preview Plan' : 'Preview Teams Plan'}
              </button>
            </div>
          </div>

          {/* Concrete Feature Matrix */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)]">
                  <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">Capability</th>
                  <th className="py-3.5 px-5 font-semibold text-[var(--text-secondary)]">Free</th>
                  <th className="py-3.5 px-5 font-semibold text-[var(--accent-primary)]">CalmaMind+</th>
                  <th className="py-3.5 px-5 font-semibold text-[var(--text-secondary)]">Teams</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-[var(--text-secondary)]">
                <tr>
                  <td className="py-3 px-5 text-[var(--text-primary)]">Breathing protocols</td>
                  <td className="py-3 px-5 font-mono tabular-nums">3 core</td>
                  <td className="py-3 px-5 font-mono tabular-nums">5 + Custom</td>
                  <td className="py-3 px-5 font-mono tabular-nums">5 + Custom</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[var(--text-primary)]">Situational playbooks</td>
                  <td className="py-3 px-5 font-mono tabular-nums">5 guides</td>
                  <td className="py-3 px-5 font-mono tabular-nums">All 8 guides</td>
                  <td className="py-3 px-5 font-mono tabular-nums">All 8 + Team kits</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[var(--text-primary)]">Live sound channels</td>
                  <td className="py-3 px-5 font-mono tabular-nums">4 nature/noise</td>
                  <td className="py-3 px-5 font-mono tabular-nums">All 7 + Binaural</td>
                  <td className="py-3 px-5 font-mono tabular-nums">All 7 + Binaural</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[var(--text-primary)]">Accessibility controls</td>
                  <td className="py-3 px-5">Full suite</td>
                  <td className="py-3 px-5">Full suite</td>
                  <td className="py-3 px-5">Full suite</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[var(--text-primary)]">SOS Panic Reset</td>
                  <td className="py-3 px-5">Unlimited</td>
                  <td className="py-3 px-5">Unlimited</td>
                  <td className="py-3 px-5">Unlimited</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Revenue KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--border-hairline)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-hairline)]">
            <div className="py-5 px-4 sm:px-6 space-y-1">
              <p className="text-xs text-[var(--text-secondary)]">Projected MRR</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--accent-primary)]">
                {formatMoney(revenueStats.totalMrr)}
              </p>
            </div>
            <div className="py-5 px-4 sm:px-6 space-y-1">
              <p className="text-xs text-[var(--text-secondary)]">Projected ARR</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
                {formatMoney(revenueStats.arr)}
              </p>
            </div>
            <div className="py-5 px-4 sm:px-6 space-y-1">
              <p className="text-xs text-[var(--text-secondary)]">Paid Plus members</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
                {revenueStats.plusSubscribers.toLocaleString()}
              </p>
            </div>
            <div className="py-5 px-4 sm:px-6 space-y-1">
              <p className="text-xs text-[var(--text-secondary)]">Est. subscriber LTV</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
                {formatMoney(revenueStats.estLtv)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Assumptions */}
            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-5">
              <h2 className="font-display text-xl font-medium">Model your growth levers</h2>

              <label className="block space-y-1.5">
                <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Monthly active free users</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                    {freeUsers.toLocaleString()}
                  </span>
                </span>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={freeUsers}
                  onChange={(e) => setFreeUsers(Number(e.target.value))}
                  className="calm-slider w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Free-to-paid conversion</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                    {convRate.toFixed(1)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={0.5}
                  value={convRate}
                  onChange={(e) => setConvRate(Number(e.target.value))}
                  className="calm-slider w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Annual billing mix</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                    {annualShare}%
                  </span>
                </span>
                <input
                  type="range"
                  min={10}
                  max={90}
                  step={5}
                  value={annualShare}
                  onChange={(e) => setAnnualShare(Number(e.target.value))}
                  className="calm-slider w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Corporate & clinic seats ($8/seat)</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                    {teamSeats.toLocaleString()}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={2000}
                  step={20}
                  value={teamSeats}
                  onChange={(e) => setTeamSeats(Number(e.target.value))}
                  className="calm-slider w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Monthly churn rate</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                    {churnPct.toFixed(1)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={1.5}
                  max={12}
                  step={0.1}
                  value={churnPct}
                  onChange={(e) => setChurnPct(Number(e.target.value))}
                  className="calm-slider w-full"
                />
              </label>
            </div>

            {/* Chart & High-Yield Strategies */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-medium">12-month MRR ramp</h2>
                  <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                    Consumer {formatMoney(revenueStats.consumerMrr)} · Teams{' '}
                    {formatMoney(revenueStats.b2bMrr)}
                  </p>
                </div>

                <div className="h-48 flex items-end gap-2 pt-4">
                  {revenueStats.months.map((m) => {
                    const heightPct = Math.max(10, (m.value / Math.max(1, revenueStats.totalMrr)) * 100);
                    return (
                      <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                        <div
                          className="w-full rounded-t-md bg-[var(--accent-primary)]/85 hover:bg-[var(--accent-primary)] transition-colors"
                          style={{ height: `${heightPct}%` }}
                          title={`${m.month}: ${formatMoney(m.value)}`}
                        />
                        <span className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)]">
                          {m.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-3">
                <h3 className="font-display text-lg font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
                  Practical ways to grow CalmaMind revenue
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  <li>
                    <strong className="text-[var(--text-primary)] font-medium">Keep SOS free for trust:</strong>{' '}
                    Free emergency resets create strong word-of-mouth and naturally introduce users to daily Plus rituals.
                  </li>
                  <li>
                    <strong className="text-[var(--text-primary)] font-medium">Anchor annual plans:</strong>{' '}
                    Annual pricing reduces churn, funds marketing up front, and rewards committed calm habits.
                  </li>
                  <li>
                    <strong className="text-[var(--text-primary)] font-medium">Sell team seats early:</strong>{' '}
                    A single 100-seat wellness contract equals over 120 consumer subscribers at lower churn.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Demo Checkout Modal */}
      {confirmTier && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="max-w-md w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 space-y-5">
            <h2 className="font-display text-2xl font-medium">
              {confirmTier === 'free'
                ? 'Switch to Free Sanctuary'
                : confirmTier === 'plus'
                ? 'Preview CalmaMind+ Access'
                : 'Preview Teams & Clinics Access'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              This is an interactive plan preview inside the app—no payment card is collected and no real charge is made. Connect a payment provider such as Stripe when launching to customers.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmTier(null)}
                className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="min-h-[42px] px-5 py-2 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
              >
                Confirm Preview Switch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
