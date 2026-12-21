import { AccessibilitySettings, AppDataState, StressCheckIn } from '../types/calmamind';

const STORAGE_KEY = 'calmamind_state_v1';

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  theme: 'light',
  highContrast: false,
  fontScale: 'normal',
  reducedMotion: false,
  voiceGuidance: false,
  breathChimes: true,
};

export const DEFAULT_STATE: AppDataState = {
  checkIns: [],
  journals: [],
  savedMixes: [],
  activePlan: 'free',
  billingCycle: 'annual',
  accessibility: DEFAULT_ACCESSIBILITY,
};

export function loadAppState(): AppDataState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    return {
      checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : [],
      journals: Array.isArray(parsed.journals) ? parsed.journals : [],
      savedMixes: Array.isArray(parsed.savedMixes) ? parsed.savedMixes : [],
      activePlan:
        parsed.activePlan === 'plus' || parsed.activePlan === 'teams'
          ? parsed.activePlan
          : 'free',
      billingCycle: parsed.billingCycle === 'monthly' ? 'monthly' : 'annual',
      accessibility: {
        ...DEFAULT_ACCESSIBILITY,
        ...(parsed.accessibility ?? {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveAppState(state: AppDataState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function createSampleWeekCheckIns(): StressCheckIn[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    {
      id: 'sample-6',
      timestamp: new Date(now - 6 * day).toISOString(),
      stressBefore: 8,
      stressAfter: 5,
      trigger: 'Work deadline',
      bodySignal: 'Tight shoulders',
      emotion: 'Overwhelmed',
      minutes: 5,
      source: 'breathe',
    },
    {
      id: 'sample-5',
      timestamp: new Date(now - 5 * day).toISOString(),
      stressBefore: 7,
      stressAfter: 4,
      trigger: 'Sleep deficit',
      bodySignal: 'Shallow breath',
      emotion: 'Drained',
      minutes: 6,
      source: 'situation',
    },
    {
      id: 'sample-4',
      timestamp: new Date(now - 4 * day).toISOString(),
      stressBefore: 6,
      stressAfter: 3,
      trigger: 'Social tension',
      bodySignal: 'Clenched jaw',
      emotion: 'Anxious',
      minutes: 4,
      source: 'sos',
    },
    {
      id: 'sample-3',
      timestamp: new Date(now - 3 * day).toISOString(),
      stressBefore: 7,
      stressAfter: 4,
      trigger: 'Information overload',
      bodySignal: 'Racing chest',
      emotion: 'Scattered',
      minutes: 5,
      source: 'breathe',
    },
    {
      id: 'sample-2',
      timestamp: new Date(now - 2 * day).toISOString(),
      stressBefore: 5,
      stressAfter: 3,
      trigger: 'Work deadline',
      bodySignal: 'Tight shoulders',
      emotion: 'Hopeful',
      minutes: 7,
      source: 'checkin',
    },
    {
      id: 'sample-1',
      timestamp: new Date(now - 1 * day).toISOString(),
      stressBefore: 4,
      stressAfter: 2,
      trigger: 'Uncertainty',
      bodySignal: 'Calm and steady',
      emotion: 'Grounded',
      minutes: 5,
      source: 'breathe',
    },
  ];
}

export function calculateStreak(checkIns: StressCheckIn[]): number {
  if (checkIns.length === 0) return 0;
  const uniqueDays = new Set(
    checkIns.map((c) => {
      const d = new Date(c.timestamp);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );

  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (uniqueDays.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // Allow streak to continue if yesterday was logged
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function exportCheckInsCsv(checkIns: StressCheckIn[]): void {
  const header = [
    'Date',
    'Time',
    'Source',
    'Stress Before',
    'Stress After',
    'Minutes',
    'Trigger',
    'Body Signal',
    'Emotion',
    'Note',
  ];
  const escape = (val: string | number | undefined) => {
    const str = String(val ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };
  const rows = checkIns.map((c) => {
    const d = new Date(c.timestamp);
    return [
      d.toLocaleDateString(),
      d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      c.source,
      c.stressBefore,
      c.stressAfter ?? '',
      c.minutes,
      c.trigger,
      c.bodySignal,
      c.emotion,
      c.note ?? '',
    ]
      .map(escape)
      .join(',');
  });
  const blob = new Blob([[header.join(','), ...rows].join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `calmamind-checkins-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportStateJson(state: AppDataState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `calmamind-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
