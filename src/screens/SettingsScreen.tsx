import { useEffect, useRef, useState } from 'react';
import {
  courseDoneCount,
  courseLessons,
  courseTotalTasks,
} from '../data/curriculum';
import type { ProgressState } from '../hooks/useProgress';
import type { SettingsApi } from '../hooks/useSettings';
import type { CoursesApi } from '../hooks/useCourses';
import {
  exportSave,
  parseSave,
  readFileText,
} from '../lib/saveFile';
import { parseCourseJson } from '../lib/courseFile';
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
  coursesApi: CoursesApi;
  onImport: (incoming: ProgressState) => number;
  onHome: () => void;
  onStats: () => void;
}

export function SettingsScreen({
  progress,
  settingsApi,
  coursesApi,
  onImport,
  onHome,
  onStats,
}: SettingsScreenProps) {
  const { settings, setNotifications, markExported } = settingsApi;
  const { activeCourse, courses, setActive, importCourse, removeCourse } =
    coursesApi;
  const completed = progress.completed;

  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [granted, setGranted] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const courseFileRef = useRef<HTMLInputElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  const total = courseTotalTasks(activeCourse);
  const done = courseDoneCount(activeCourse, completed);
  const { enabled, hour, minute } = settings.notifications;

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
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
      showToast(
        `Время напоминания: ${String(h).padStart(2, '0')}:${String(m).padStart(
          2,
          '0',
        )}.`,
      );
    }
  };

  const handleExport = async () => {
    if (busy) return;
    setBusy(true);
    const result = await exportSave(progress, activeCourse.id, courses, false);
    setBusy(false);
    if (result.ok) {
      markExported(Date.now());
      showToast(`Файл сохранён в папку приложения: ${result.fileName}`);
    } else {
      showToast(`Ошибка экспорта: ${result.error ?? 'неизвестно'}`);
    }
  };

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);
    const result = await exportSave(progress, activeCourse.id, courses, true);
    setBusy(false);
    if (result.ok) {
      markExported(Date.now());
      if (!result.shared) {
        showToast(`Файл сохранён: ${result.fileName}`);
      }
    } else {
      showToast(`Ошибка: ${result.error ?? 'неизвестно'}`);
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
      const parsed = parseSave(text);

      // restore any courses bundled in the save first
      for (const course of parsed.courses) {
        importCourse(course);
      }
      if (parsed.courseId) {
        setActive(parsed.courseId);
      }

      const added = onImport(parsed.progress);
      showToast(
        added > 0
          ? `Импорт завершён: добавлено ${added} задач.`
          : 'Импорт завершён: новых задач нет, прогресс уже актуален.',
      );
    } catch (e) {
      showToast(
        e instanceof Error ? e.message : 'Не удалось импортировать файл.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePickCourse = () => {
    courseFileRef.current?.click();
  };

  const handleCourseFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const text = await readFileText(file);
      const course = parseCourseJson(text);
      importCourse(course);
      showToast(`Курс «${course.title}» импортирован и выбран.`);
    } catch (e) {
      showToast(
        e instanceof Error ? e.message : 'Не удалось импортировать курс.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="screen">
      <header className="stats-header">
        <div>
          <span className="sub-header__eyebrow">Настройки</span>
          <h1>Курсы, сохранения, напоминания</h1>
        </div>
      </header>

      <section className="panel">
        <div className="panel__head">
          <h3>Курс</h3>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handlePickCourse}
            disabled={busy}
          >
            ⬆ Импорт курса
          </button>
        </div>

        <div className="course-current">
          <span className="course-current__dot" />
          <div className="course-current__body">
            <span className="course-current__title">{activeCourse.title}</span>
            <span className="course-current__meta">
              {activeCourse.blocks.length} блоков · {total} задач
              {activeCourse.author ? ` · ${activeCourse.author}` : ''}
            </span>
          </div>
          {activeCourse.builtIn ? (
            <span className="course-chip__badge">по умолчанию</span>
          ) : null}
        </div>

        {courses.length > 0 ? (
          <div className="course-list">
            {courses.map((c) => (
              <div
                key={c.id}
                className={`course-row ${
                  c.id === activeCourse.id ? 'is-active' : ''
                }`}
              >
                <div className="course-row__body">
                  <span className="course-row__title">{c.title}</span>
                  <span className="course-row__meta">
                    {c.blocks.length} блоков · {courseLessons(c).length} уроков ·{' '}
                    {courseTotalTasks(c)} задач
                  </span>
                </div>
                <div className="course-row__actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => {
                      setActive(c.id);
                      showToast(`Выбран курс «${c.title}».`);
                    }}
                    disabled={c.id === activeCourse.id}
                  >
                    {c.id === activeCourse.id ? 'Активен' : 'Выбрать'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-ghost btn--sm"
                    onClick={() => {
                      removeCourse(c.id);
                      showToast(`Курс «${c.title}» удалён.`);
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="settings-hint">
            Пока нет импортированных курсов. Скачай JSON курса и нажми «Импорт
            курса».
          </p>
        )}

        <input
          ref={courseFileRef}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          onChange={handleCourseFile}
        />
        <p className="settings-hint">
          Формат курса описан в файле <code>COURSE_FORMAT.md</code> на GitHub.
          По умолчанию всегда доступен встроенный курс.
        </p>
      </section>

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
          «Экспорт» молча сохраняет <code>vigor-save.json</code> в папку
          приложения. «Поделиться файлом» открывает меню отправки. В файл
          попадают выбранный курс и импортированные курсы.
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
          <button
            type="button"
            className="btn btn--ghost settings-share"
            onClick={handleShare}
            disabled={busy}
          >
            <span aria-hidden="true">↗</span> Поделиться файлом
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
              {done} / {total}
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
          <li>
            Импорт объединяет данные: прогресс не теряется, дубликаты не
            считаются.
          </li>
          <li>
            Старые сохранения (без курса) импортируются в курс по умолчанию.
          </li>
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