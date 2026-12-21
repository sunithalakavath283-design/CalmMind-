import { useCallback, useEffect, useState } from 'react';
import { AccessibilityDrawer } from './components/AccessibilityDrawer';
import { BreatheView } from './components/BreatheView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlansView } from './components/PlansView';
import { InstallGuideModal } from './components/PWAInstallButton';
import { SituationsView } from './components/SituationsView';
import { SosModal } from './components/SosModal';
import { SoundscapeView } from './components/SoundscapeView';
import { TodayView } from './components/TodayView';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  AccessibilitySettings,
  AppDataState,
  JournalEntry,
  NavTab,
  PlanTier,
  SavedSoundMix,
  StressCheckIn,
} from './types/calmamind';
import {
  createSampleWeekCheckIns,
  DEFAULT_STATE,
  loadAppState,
  saveAppState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<AppDataState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [breathPresetId, setBreathPresetId] = useState<string | undefined>(undefined);
  const [soundMixId, setSoundMixId] = useState<string | null>(null);
  const [sosOpen, setSosOpen] = useState<boolean>(false);
  const [a11yOpen, setA11yOpen] = useState<boolean>(false);
  const [installGuideOpen, setInstallGuideOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const pwa = usePWAInstall();

  // Persist every change cleanly to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Apply theme, contrast, font scale, and reduced-motion attributes on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.accessibility.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (state.accessibility.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    root.setAttribute('data-font-scale', state.accessibility.fontScale);
    root.setAttribute(
      'data-reduced-motion',
      state.accessibility.reducedMotion ? 'true' : 'false'
    );
  }, [state.accessibility]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3200);
  }, []);

  const handleUpdateAccessibility = useCallback(
    (patch: Partial<AccessibilitySettings>) => {
      setState((prev) => ({
        ...prev,
        accessibility: {
          ...prev.accessibility,
          ...patch,
        },
      }));
    },
    []
  );

  const handleAddCheckIn = useCallback(
    (entry: Omit<StressCheckIn, 'id' | 'timestamp'>) => {
      const created: StressCheckIn = {
        ...entry,
        id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        checkIns: [...prev.checkIns, created],
      }));
      showToast('Check-in saved privately on this device.');
    },
    [showToast]
  );

  const handleAddJournal = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'timestamp'>) => {
      const created: JournalEntry = {
        ...entry,
        id: `jr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        journals: [created, ...prev.journals],
      }));
      showToast('Reframe entry saved to your journal.');
    },
    [showToast]
  );

  const handleDeleteJournal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      journals: prev.journals.filter((j) => j.id !== id),
    }));
  }, []);

  const handleSaveMix = useCallback(
    (mix: Omit<SavedSoundMix, 'id' | 'createdAt'>) => {
      const created: SavedSoundMix = {
        ...mix,
        id: `mix-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        savedMixes: [created, ...prev.savedMixes],
      }));
      showToast(`Saved sound blend "${created.name}".`);
    },
    [showToast]
  );

  const handleDeleteMix = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      savedMixes: prev.savedMixes.filter((m) => m.id !== id),
    }));
  }, []);

  const handleLoadSampleWeek = useCallback(() => {
    setState((prev) => ({
      ...prev,
      checkIns: [...createSampleWeekCheckIns(), ...prev.checkIns],
    }));
    showToast('Loaded sample 6-day check-in trend.');
  }, [showToast]);

  const handleClearAll = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      accessibility: prev.accessibility,
    }));
    setA11yOpen(false);
    showToast('Cleared local history and saved blends.');
  }, [showToast]);

  const handleActivatePlan = useCallback(
    (plan: PlanTier) => {
      setState((prev) => ({ ...prev, activePlan: plan }));
      const label =
        plan === 'free'
          ? 'Free Sanctuary'
          : plan === 'plus'
          ? 'CalmaMind+'
          : 'Teams & Clinics';
      showToast(`Preview switched to ${label}.`);
    },
    [showToast]
  );

  const handleNavigate = useCallback(
    (tab: NavTab, options?: { breathId?: string; mixId?: string }) => {
      if (options?.breathId) {
        setBreathPresetId(options.breathId);
      }
      if (options?.mixId) {
        setSoundMixId(options.mixId);
      }
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: state.accessibility.reducedMotion ? 'auto' : 'smooth' });
    },
    [state.accessibility.reducedMotion]
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:text-white"
        >
          Skip to main content
        </a>

        <Header
          activeTab={activeTab}
          onSelectTab={(tab) => handleNavigate(tab)}
          onOpenSos={() => setSosOpen(true)}
          onOpenInstall={() => setInstallGuideOpen(true)}
        />

        <main id="main-content" className="flex-1 pb-20 md:pb-12">
          {activeTab === 'today' && (
            <TodayView
              checkIns={state.checkIns}
              journals={state.journals}
              accessibility={state.accessibility}
              onAddCheckIn={handleAddCheckIn}
              onAddJournal={handleAddJournal}
              onDeleteJournal={handleDeleteJournal}
              onLoadSampleWeek={handleLoadSampleWeek}
              onNavigate={handleNavigate}
              onOpenSos={() => setSosOpen(true)}
              onOpenAccessibility={() => setA11yOpen(true)}
              onToggleTheme={() =>
                handleUpdateAccessibility({
                  theme: state.accessibility.theme === 'dark' ? 'light' : 'dark',
                })
              }
            />
          )}

          {activeTab === 'breathe' && (
            <BreatheView
              initialPatternId={breathPresetId}
              activePlan={state.activePlan}
              accessibility={state.accessibility}
              onUpdateAccessibility={handleUpdateAccessibility}
              onLogSession={handleAddCheckIn}
              onGoToPlans={() => handleNavigate('plans')}
            />
          )}

          {activeTab === 'situations' && (
            <SituationsView
              activePlan={state.activePlan}
              onStartBreath={(id) => handleNavigate('breathe', { breathId: id })}
              onStartMix={(id) => handleNavigate('soundscape', { mixId: id })}
              onLogComplete={handleAddCheckIn}
              onGoToPlans={() => handleNavigate('plans')}
            />
          )}

          {activeTab === 'soundscape' && (
            <SoundscapeView
              activePlan={state.activePlan}
              initialMixId={soundMixId}
              savedMixes={state.savedMixes}
              onSaveMix={handleSaveMix}
              onDeleteMix={handleDeleteMix}
              onGoToPlans={() => handleNavigate('plans')}
            />
          )}

          {activeTab === 'plans' && (
            <PlansView
              activePlan={state.activePlan}
              billingCycle={state.billingCycle}
              onChangeBilling={(billingCycle) =>
                setState((prev) => ({ ...prev, billingCycle }))
              }
              onActivatePlan={handleActivatePlan}
            />
          )}
        </main>

        <footer className="border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] pb-20 md:pb-8 pt-6">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
            <div className="space-y-1">
              <p className="font-medium text-[var(--text-primary)]">CalmaMind</p>
              <p>
                Entries stay private in your browser. Not a substitute for professional medical or crisis care.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 shrink-0">
              <button
                type="button"
                onClick={() => setA11yOpen(true)}
                className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Accessibility
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('plans')}
                className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Plans & Revenue
              </button>
              {!pwa.isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    if (pwa.isInstallable) {
                      void pwa.install();
                    } else {
                      setInstallGuideOpen(true);
                    }
                  }}
                  className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Install app
                </button>
              )}
              <button
                type="button"
                onClick={() => setSosOpen(true)}
                className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                SOS Reset
              </button>
            </div>
          </div>
        </footer>

        <SosModal
          open={sosOpen}
          accessibility={state.accessibility}
          onClose={() => setSosOpen(false)}
          onComplete={handleAddCheckIn}
        />

        <AccessibilityDrawer
          open={a11yOpen}
          settings={state.accessibility}
          appState={state}
          onUpdate={handleUpdateAccessibility}
          onClearAll={handleClearAll}
          onOpenInstall={() => setInstallGuideOpen(true)}
          onClose={() => setA11yOpen(false)}
        />

        <InstallGuideModal
          open={installGuideOpen}
          isIOS={pwa.isIOS}
          isAndroid={pwa.isAndroid}
          isInstallable={pwa.isInstallable}
          onInstall={pwa.install}
          onClose={() => setInstallGuideOpen(false)}
        />

        <OfflineIndicator />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#14211d] text-white dark:bg-[#edf3f1] dark:text-[#14211d] text-xs font-medium shadow-lg whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
