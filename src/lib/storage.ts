import { Exam, AppSettings } from '../types/exam';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  alwaysOnTop: false,
  launchAtStartup: false,
  countdownFormat: 'full',
  notificationsEnabled: true,
  notify7Days: true,
  notify3Days: true,
  notify1Day: true,
  notifyMorning: true,
  widgetOpacity: 95,
  widgetSize: 'normal',
  viewMode: 'compact',
  lastNotifiedMap: {}
};

const EXAMS_KEY = 'examdock_exams_v1';
const SETTINGS_KEY = 'examdock_settings_v1';

let tauriStore: any = null;

async function getTauriStore() {
  if (tauriStore) return tauriStore;
  try {
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      const { load } = await import('@tauri-apps/plugin-store');
      tauriStore = await load('examdock_data.json');
      return tauriStore;
    }
  } catch (e) {
    console.warn('Tauri store unavailable, falling back to localStorage', e);
  }
  return null;
}

export async function loadExams(): Promise<Exam[]> {
  try {
    const store = await getTauriStore();
    if (store) {
      const stored = await store.get(EXAMS_KEY);
      if (Array.isArray(stored)) {
        return stored as Exam[];
      }
    }
  } catch (err) {
    console.warn('Could not load from Tauri store, trying localStorage', err);
  }

  // Fallback to localStorage
  try {
    const raw = localStorage.getItem(EXAMS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('LocalStorage error:', err);
  }

  return [];
}

export async function saveExams(exams: Exam[]): Promise<void> {
  try {
    const store = await getTauriStore();
    if (store) {
      await store.set(EXAMS_KEY, exams);
      await store.save();
    }
  } catch (err) {
    console.warn('Could not save to Tauri store', err);
  }

  try {
    localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
  } catch (err) {
    console.warn('LocalStorage save error:', err);
  }
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const store = await getTauriStore();
    if (store) {
      const stored = await store.get(SETTINGS_KEY);
      if (stored && typeof stored === 'object') {
        return { ...DEFAULT_SETTINGS, ...stored } as AppSettings;
      }
    }
  } catch (err) {
    console.warn('Could not load settings from Tauri store', err);
  }

  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (err) {
    console.warn('LocalStorage settings error:', err);
  }

  return DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    const store = await getTauriStore();
    if (store) {
      await store.set(SETTINGS_KEY, settings);
      await store.save();
    }
  } catch (err) {
    console.warn('Could not save settings to Tauri store', err);
  }

  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('LocalStorage settings save error:', err);
  }
}
