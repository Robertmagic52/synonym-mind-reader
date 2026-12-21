export type InjectFormat = 'get-value' | 'get-word' | 'post-json' | 'post-form';
export type SafariLaunchMode = 'x-safari' | 'https';
export type GoogleThemeMode = 'auto' | 'light' | 'dark';

export interface HotspotRect {
  /** Percentage from left (0 - 100) */
  x: number;
  /** Percentage from top (0 - 100) */
  y: number;
  /** Percentage width (0 - 100) */
  width: number;
  /** Percentage height (0 - 100) */
  height: number;
}

export interface AppSettings {
  screenshotDataUrl: string | null;
  hotspot: HotspotRect;
  startWord: string;
  endWord: string;
  countdownSeconds: number;
  constantMonitoring: boolean;
  stopMicOnTrigger: boolean;
  openInSafari: boolean;
  safariLaunchMode: SafariLaunchMode;
  googleTheme: GoogleThemeMode;
  injectEnabled: boolean;
  injectId: string;
  injectFormat: InjectFormat;
  stealthDot: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  screenshotDataUrl: null,
  hotspot: {
    x: 40,
    y: 44,
    width: 20,
    height: 11,
  },
  startWord: 'imagine',
  endWord: 'now',
  countdownSeconds: 0,
  constantMonitoring: true,
  stopMicOnTrigger: true,
  openInSafari: true,
  safariLaunchMode: 'x-safari',
  googleTheme: 'auto',
  injectEnabled: true,
  injectId: '19470',
  injectFormat: 'get-value',
  stealthDot: true,
};

const STORAGE_KEY = 'synonym_mind_reader_settings_v1';

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      hotspot: {
        ...DEFAULT_SETTINGS.hotspot,
        ...(parsed.hotspot || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

/**
 * Compresses an uploaded home screen screenshot to JPEG so it fits comfortably
 * in localStorage without hitting the ~5MB browser quota.
 */
export function compressImageFile(file: File, maxDim = 1600, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
