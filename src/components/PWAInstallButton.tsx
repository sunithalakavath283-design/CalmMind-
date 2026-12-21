import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallGuideModalProps {
  open: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isInstallable: boolean;
  onInstall: () => Promise<boolean>;
  onClose: () => void;
}

type PlatformTab = 'android' | 'ios';

export function InstallGuideModal({
  open,
  isIOS,
  isAndroid,
  isInstallable,
  onInstall,
  onClose,
}: InstallGuideModalProps) {
  const [platform, setPlatform] = useState<PlatformTab>(isIOS ? 'ios' : 'android');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const SHARED_APP_URL =
    'https://ais-pre-sdy7ick5hhidu5nmlsnpao-418804313555.asia-southeast1.run.app';
  const installUrl =
    typeof window !== 'undefined'
      ? window.location.hostname.startsWith('ais-dev-')
        ? SHARED_APP_URL
        : window.location.origin
      : SHARED_APP_URL;

  useEffect(() => {
    setPlatform(isIOS ? 'ios' : 'android');
  }, [isIOS, open]);

  useEffect(() => {
    if (!open || !installUrl) return;
    let active = true;
    QRCode.toDataURL(installUrl, {
      width: 220,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#14211d',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [open, installUrl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleInstallClick = async () => {
    const accepted = await onInstall();
    if (accepted) onClose();
  };

  const handleCopyLink = async () => {
    if (!installUrl) return;
    try {
      await navigator.clipboard.writeText(installUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/pwa-192x192.png"
              alt="CalmaMind app icon"
              className="w-14 h-14 rounded-2xl border border-[var(--border-hairline)] shadow-sm shrink-0"
            />
            <div>
              <h2
                id="install-guide-title"
                className="font-display text-xl font-medium text-[var(--text-primary)]"
              >
                Install CalmaMind
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 flex items-center gap-1.5">
                <WifiOff className="w-3 h-3 text-[var(--accent-primary)] shrink-0" />
                Full-screen &amp; works offline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install dialog"
            className="min-h-[36px] min-w-[36px] rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* One-tap native install when supported */}
        {isInstallable && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium bg-[var(--accent-primary)] text-white dark:text-[#081210] hover:bg-[var(--accent-primary-hover)] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Install App Now
          </button>
        )}

        {/* QR code for opening directly on a phone (shown mainly on desktop/tablet) */}
        {!isIOS && !isAndroid && qrDataUrl && (
          <div className="rounded-xl bg-[var(--surface-muted)] border border-[var(--border-hairline)] p-4 flex flex-col items-center text-center gap-3">
            <img
              src={qrDataUrl}
              alt="QR code to open CalmaMind on your phone"
              width={168}
              height={168}
              className="rounded-lg bg-white p-1.5 border border-[var(--border-hairline)]"
            />
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-primary)] flex items-center justify-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Scan with your phone camera to install
              </p>
              <p className="text-[11px] text-[var(--text-secondary)] break-all max-w-[280px]">
                {installUrl}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    Link copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy link
                  </>
                )}
              </button>
              <a
                href={qrDataUrl}
                download="calmamind-qr.png"
                className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save QR
              </a>
            </div>
          </div>
        )}

        {/* Platform tabs */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--surface-muted)]">
            <button
              type="button"
              onClick={() => setPlatform('android')}
              className={`py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                platform === 'android'
                  ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Android (Chrome)
            </button>
            <button
              type="button"
              onClick={() => setPlatform('ios')}
              className={`py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                platform === 'ios'
                  ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              iPhone / iPad (Safari)
            </button>
          </div>

          {platform === 'android' ? (
            <ol className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface-muted)]">
                <span className="w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white dark:text-[#081210] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Open the app link in <strong className="text-[var(--text-primary)]">Chrome</strong> on your phone and tap the menu{' '}
                  <strong className="text-[var(--text-primary)] inline-flex items-center gap-0.5">
                    (<MoreVertical className="w-3.5 h-3.5 inline" />)
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface-muted)]">
                <span className="w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white dark:text-[#081210] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Tap <strong className="text-[var(--text-primary)]">Install app</strong> or{' '}
                  <strong className="text-[var(--text-primary)]">Add to Home screen</strong>, then confirm.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface-muted)]">
                <span className="w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white dark:text-[#081210] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Open the app link in <strong className="text-[var(--text-primary)]">Safari</strong> and tap{' '}
                  <strong className="text-[var(--text-primary)] inline-flex items-center gap-1">
                    Share <Share className="w-3.5 h-3.5 inline" />
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface-muted)]">
                <span className="w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white dark:text-[#081210] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Scroll down and tap{' '}
                  <strong className="text-[var(--text-primary)] inline-flex items-center gap-1">
                    Add to Home Screen <PlusSquare className="w-3.5 h-3.5 inline" />
                  </strong>
                  , then tap <strong className="text-[var(--text-primary)]">Add</strong>.
                </span>
              </li>
            </ol>
          )}
        </div>

        {(isIOS || isAndroid) && (
          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Link copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy app link
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer';
  onOpenGuide: () => void;
}

export function PWAInstallButton({
  variant = 'header',
  onOpenGuide,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    onOpenGuide();
  };

  if (variant === 'drawer') {
    return (
      <div className="space-y-2 pt-2">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          Phone &amp; Desktop App
        </span>
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium border border-[var(--border-hairline)] bg-[var(--surface-muted)] hover:bg-[var(--accent-soft)] text-[var(--text-primary)] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[var(--accent-primary)]" />
          {isInstallable
            ? 'Install CalmaMind App'
            : isIOS
            ? 'Add to iPhone Home Screen'
            : 'Open App Installer'}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Install CalmaMind app"
      className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent-primary)]" />
      <span>Install</span>
    </button>
  );
}
