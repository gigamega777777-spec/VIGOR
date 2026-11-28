import { useCallback, useRef, useState } from 'react';

const STORAGE_KEY = 'vigor.settings.v1';

export interface SettingsState {
  notifications: {
    enabled: boolean;
    hour: number;
    minute: number;
  };
  lastExportAt: number | null;
}

function initialState(): SettingsState {
  return {
    notifications: { enabled: false, hour: 19, minute: 0 },
    lastExportAt: null,
  };
}

function load(): SettingsState {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(STORAGE_KEY)
        : null;
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as Partial<SettingsState> | null;
    if (!parsed || typeof parsed !== 'object') return initialState();

    const n = parsed.notifications;
    const hour =
      typeof n?.hour === 'number' && n.hour >= 0 && n.hour <= 23
        ? Math.floor(n.hour)
        : 19;
    const minute =
      typeof n?.minute === 'number' && n.minute >= 0 && n.minute <= 59
        ? Math.floor(n.minute)
        : 0;

    return {
      notifications: {
        enabled: Boolean(n?.enabled),
        hour,
        minute,
      },
      lastExportAt:
        typeof parsed.lastExportAt === 'number' &&
        isFinite(parsed.lastExportAt)
          ? parsed.lastExportAt
          : null,
    };
  } catch {
    return initialState();
  }
}

function save(state: SettingsState): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    /* ignore */
  }
}

export interface SettingsApi {
  settings: SettingsState;
  update: (patch: Partial<SettingsState>) => void;
  setNotifications: (
    enabled: boolean,
    hour: number,
    minute: number,
  ) => void;
  markExported: (ts: number) => void;
}

export function useSettings(): SettingsApi {
  const [settings, setSettings] = useState<SettingsState>(load);
  const ref = useRef(settings);

  const commit = useCallback((next: SettingsState) => {
    ref.current = next;
    save(next);
    setSettings(next);
  }, []);

  const update = useCallback(
    (patch: Partial<SettingsState>) => {
      commit({ ...ref.current, ...patch });
    },
    [commit],
  );

  const setNotifications = useCallback(
    (enabled: boolean, hour: number, minute: number) => {
      commit({
        ...ref.current,
        notifications: { enabled, hour, minute },
      });
    },
    [commit],
  );

  const markExported = useCallback(
    (ts: number) => {
      commit({ ...ref.current, lastExportAt: ts });
    },
    [commit],
  );

  return { settings, update, setNotifications, markExported };
}