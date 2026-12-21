export type InjectFormat = 'get-value' | 'get-word' | 'post-json' | 'post-form';
export type SafariLaunchMode = 'x-safari' | 'https';
export type GoogleThemeMode = 'auto' | 'light' | 'dark';
export type MicInputMode = 'web-speech' | 'keyboard-mic';
export type TriggerMode = 'end-only' | 'start-end';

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
  screenshotTopColor: string;
  hotspot: HotspotRect;
  triggerMode: TriggerMode;
  startWord: string;
  endWord: string;
  micInputMode: MicInputMode;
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
  debugOverlay: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  screenshotDataUrl: null,
  screenshotTopColor: '#000000',
  hotspot: {
    x: 40,
    y: 44,
    width: 20,
    height: 11,
  },
  triggerMode: 'end-only',
  startWord: 'imagine',
  endWord: 'now',
  micInputMode: 'keyboard-mic',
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
  debugOverlay: false,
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
 * Samples the average RGB color of the top strip of an uploaded home screen
 * screenshot so iOS 26/27 #sbar paints the status bar seamlessly to match.
 */
export function sampleTopStripColor(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve('#000000');
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const w = 32;
        const h = 4;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('#000000');
          return;
        }
        // Sample the top 3% band of the screenshot
        ctx.drawImage(img, 0, 0, img.width, Math.max(4, Math.round(img.height * 0.03)), 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          n++;
        }
        if (!n) {
          resolve('#000000');
          return;
        }
        const hex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
        resolve(`#${hex(r)}${hex(g)}${hex(b)}`);
      } catch {
        resolve('#000000');
      }
    };
    img.src = dataUrl;
  });
}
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
