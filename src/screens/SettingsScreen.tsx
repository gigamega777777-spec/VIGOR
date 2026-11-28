import { useEffect, useRef, useState } from 'react';
import { TOTAL_TASKS, totalDoneCount } from '../data/curriculum';
import type { ProgressState } from '../hooks/useProgress';
import type { SettingsApi } from '../hooks/useSettings';
import {
  exportSave,
  parseSave,
  readFileText,
} from '../lib/saveFile';
import {
  cancelDailyReminder,
  hasNotificationPermission,
  scheduleDailyReminder,
} from '../lib/notifications';
import { formatDate } from '../utils/date';
import { BottomNav } from '../components/BottomNav';

interface SettingsScreenProps {
  progress: ProgressState;
  settingsApi: SettingsApi;
  onImport: (incoming: ProgressState) => number;
  onHome: () => void;
  onStats: () => void;
}

export function SettingsScreen({
  progress,
  settingsApi,
  onImport,
  onHome,
  onStats,
}: SettingsScreenProps) {
  const { settings, setNotifications, markExported } = settingsApi;
  const completed = progress.completed;
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [granted, setGranted] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  const done = totalDoneCount(completed);
  const { enabled, hour, minute } = settings.notifications;

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    let alive = true;
    hasNotificationPermission().then((g) => {
      if (alive) setGranted(g);
    });
    // restore the schedule after reboot / app update
    if (settings.notifications.enabled) {
      scheduleDailyReminder(
        settings.notifications.hour,
        settings.notifications.minute,
      );
    }
    return () => {
      alive = false;
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(
    2,
    '0',
  )}`;

  const handleToggle = async (next: boolean) => {
    if (next) {
      const ok = await scheduleDailyReminder(hour, minute);
      setGranted(ok);
      if (ok) {
        setNotifications(true, hour, minute);
        showToast(`Напоминание включено: каждый день в ${timeLabel}.`);
      } else {
        showToast(
          'Не удалось включить уведомления. Разреши их в настройках Android.',
        );
      }
    } else {
      await cancelDailyReminder();
      setNotifications(false, hour, minute);
      showToast('Ежедневное напоминание выключено.');
    }
  };

  const handleTimeChange = (value: string) => {
    const [h, m] = value.split(':').map((n) => parseInt(n, 10));
    if (Number.isNaN(h) || Number.isNaN(m)) return;
    setNotifications(enabled, h, m);
    if (enabled) {
      scheduleDailyReminder(h, m);
      showToast(`Время напоминания: ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}.`);
    }
  };

  const handleExport = async () => {
    if (busy) return;
    setBusy(true);
    const result = await exportSave(progress);
    setBusy(false);
    if (result.ok) {
      markExported(Date.now());
      showToast(
        result.shared
          ? 'Файл сохранён. Выбери, куда его отправить.'
          : `Файл сохранён: ${result.fileName}`,
      );
    } else {
      showToast(`Ошибка экспорта: ${result.error ?? 'неизвестно'}`);
    }
  };

  const handlePickFile = () => {
    fileRef.current?.click();
  };

  const handleFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const text = await readFileText(file);
      const { progress } = parseSave(text);
      const added = onImport(progress);
      showToast(
        added > 0
          ? `Импорт завершён: добавлено ${added} задач.`
          : 'Импорт завершён: новых задач нет, прогресс уже актуален.',
      );
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Не удалось импортировать файл.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="screen">
      <header className="stats-header">
        <div>
          <span className="sub-header__eyebrow">Настройки</span>
          <h1>Сохранения и напоминания</h1>
        </div>
      </header>

      <section className="panel">
        <div className="panel__head">
          <h3>Ежедневное напоминание</h3>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Ежедневное напоминание"
            className={`switch ${enabled ? 'is-on' : ''}`}
            onClick={() => handleToggle(!enabled)}
          >
            <span className="switch__thumb" />
          </button>
        </div>
        <p className="settings-hint">
          Напоминание приходит каждый день, чтобы ты не забыл зайти и закрыть
          хотя бы одну задачу.
        </p>

        <label className="time-row">
          <span className="time-row__label">Время</span>
          <input
            type="time"
            className="time-input"
            value={timeLabel}
            onChange={(e) => handleTimeChange(e.target.value)}
          />
        </label>

        <div className="settings-status">
          <span className={`dot ${granted || !enabled ? 'is-ok' : 'is-off'}`} />
          {enabled
            ? granted
              ? `Включено · каждый день в ${timeLabel}`
              : 'Включено, но нет разрешения на уведомления'
            : 'Выключено'}
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>Сохранение прогресса</h3>
        </div>
        <p className="settings-hint">
          Файл <code>vigor-save.json</code> сохраняется в папку приложения, а
          также его можно отправить через меню «Поделиться».
        </p>

        <div className="settings-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleExport}
            disabled={busy}
          >
            <span aria-hidden="true">⬇</span> Экспорт
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={handlePickFile}
            disabled={busy}
          >
            <span aria-hidden="true">⬆</span> Импорт
          </button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          onChange={handleFile}
        />

        <div className="settings-meta">
          <div>
            <span className="settings-meta__label">Задач выполнено</span>
            <span className="settings-meta__value">
              {done} / {TOTAL_TASKS}
            </span>
          </div>
          <div>
            <span className="settings-meta__label">Последний экспорт</span>
            <span className="settings-meta__value">
              {settings.lastExportAt
                ? formatDate(settings.lastExportAt)
                : 'ещё не было'}
            </span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>Как это работает</h3>
        </div>
        <ul className="settings-list">
          <li>Экспорт создаёт JSON-файл со всеми галочками и датами.</li>
          <li>Импорт объединяет данные: прогресс не теряется, дубликаты не считаются.</li>
          <li>Файл можно перенести на другое устройство и импортировать там.</li>
        </ul>
      </section>

      {toast ? <div className="toast">{toast}</div> : null}

      <BottomNav
        active="settings"
        onHome={onHome}
        onStats={onStats}
        onSettings={() => {}}
      />
    </div>
  );
}