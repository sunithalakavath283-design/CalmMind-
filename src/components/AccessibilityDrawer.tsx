import { useEffect } from 'react';
import { Download, Trash2, X } from 'lucide-react';
import {
  AccessibilitySettings,
  AppDataState,
  FontScale,
} from '../types/calmamind';
import { exportCheckInsCsv, exportStateJson } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface AccessibilityDrawerProps {
  open: boolean;
  settings: AccessibilitySettings;
  appState: AppDataState;
  onUpdate: (patch: Partial<AccessibilitySettings>) => void;
  onClearAll: () => void;
  onOpenInstall: () => void;
  onClose: () => void;
}

const FONT_SCALES: { id: FontScale; label: string }[] = [
  { id: 'normal', label: 'Default' },
  { id: 'large', label: 'Large' },
  { id: 'xlarge', label: 'Extra Large' },
];

export function AccessibilityDrawer({
  open,
  settings,
  appState,
  onUpdate,
  onClearAll,
  onOpenInstall,
  onClose,
}: AccessibilityDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-md bg-[var(--surface-card)] border-l border-[var(--border-hairline)] h-full overflow-y-auto p-6 sm:p-8 flex flex-col justify-between gap-8">
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="a11y-drawer-title" className="font-display text-2xl font-medium">
                Accessibility & Comfort
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Tailor readability, motion, contrast, and audio cues to suit your sensory needs.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close accessibility settings"
              className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Theme */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Appearance
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--surface-muted)]">
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'light' })}
                className={`py-2 rounded-md text-xs font-medium cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Light Canvas
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'dark' })}
                className={`py-2 rounded-md text-xs font-medium cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Twilight Dark
              </button>
            </div>
          </div>

          {/* Font Scale */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Text size
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--surface-muted)]">
              {FONT_SCALES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onUpdate({ fontScale: s.id })}
                  className={`py-2 rounded-md text-xs font-medium cursor-pointer ${
                    settings.fontScale === s.id
                      ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {[
              {
                key: 'highContrast' as const,
                title: 'High-contrast mode',
                desc: 'Sharpens borders and text for maximum visual clarity.',
              },
              {
                key: 'reducedMotion' as const,
                title: 'Reduce motion',
                desc: 'Stops expanding breath rings and smooth transitions.',
              },
              {
                key: 'breathChimes' as const,
                title: 'Soft breath chimes',
                desc: 'Plays gentle tones at each inhale, hold, and exhale.',
              },
              {
                key: 'voiceGuidance' as const,
                title: 'Spoken voice cues',
                desc: 'Reads breathing cues aloud using your browser voice.',
              },
            ].map((item) => {
              const enabled = settings[item.key];
              return (
                <label
                  key={item.key}
                  className="py-4 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => onUpdate({ [item.key]: e.target.checked })}
                    className="w-5 h-5 accent-[var(--accent-primary)] shrink-0 cursor-pointer"
                  />
                </label>
              );
            })}
          </div>

          {/* Install as App */}
          <PWAInstallButton
            variant="drawer"
            onOpenGuide={() => {
              onClose();
              onOpenInstall();
            }}
          />

          {/* Keyboard shortcuts */}
          <div className="space-y-2 text-xs text-[var(--text-secondary)]">
            <h3 className="font-semibold text-[var(--text-primary)]">Keyboard shortcuts</h3>
            <p className="flex justify-between">
              <span>Start / pause breathing</span>
              <kbd className="font-mono px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--text-primary)]">
                Space
              </kbd>
            </p>
            <p className="flex justify-between">
              <span>Reset breathing timer</span>
              <kbd className="font-mono px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--text-primary)]">
                R
              </kbd>
            </p>
            <p className="flex justify-between">
              <span>Close active dialog</span>
              <kbd className="font-mono px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--text-primary)]">
                Esc
              </kbd>
            </p>
          </div>
        </div>

        {/* Local Data Actions */}
        <div className="space-y-3 pt-4 border-t border-[var(--border-hairline)]">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Your local data ({appState.checkIns.length} check-ins, {appState.journals.length} journals)
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportStateJson(appState)}
              className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border border-[var(--border-hairline)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => exportCheckInsCsv(appState.checkIns)}
              className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border border-[var(--border-hairline)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border border-red-300 dark:border-red-900/70 text-red-700 dark:text-red-400 inline-flex items-center gap-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
