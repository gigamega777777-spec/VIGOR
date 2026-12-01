import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { isValidTaskId, type Course } from '../data/curriculum';
import type { ProgressState } from '../hooks/useProgress';

const APP_TAG = 'VIGOR';
const SCHEMA = 1;
const EXPORT_NAME = 'vigor-save.json';

export interface SaveFile {
  app: typeof APP_TAG;
  schema: number;
  exportedAt: number;
  /** active course id; absent in old saves -> default course */
  courseId?: string;
  /** imported course definitions, so a backup is portable */
  courses?: Course[];
  progress: ProgressState;
}

export function buildSaveFile(
  progress: ProgressState,
  courseId?: string,
  courses?: Course[],
): SaveFile {
  return {
    app: APP_TAG,
    schema: SCHEMA,
    exportedAt: Date.now(),
    courseId,
    courses: courses && courses.length > 0 ? courses : undefined,
    progress,
  };
}

export function serializeSave(
  progress: ProgressState,
  courseId?: string,
  courses?: Course[],
): string {
  return JSON.stringify(buildSaveFile(progress, courseId, courses), null, 2);
}

/** Parse + validate an imported file. Throws with a Russian message on error. */
export function parseSave(text: string): {
  progress: ProgressState;
  exportedAt: number | null;
  courseId: string | null;
  courses: Course[];
} {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Файл не является корректным JSON.');
  }

  if (!raw || typeof raw !== 'object') {
    throw new Error('Файл сохранения повреждён.');
  }

  const obj = raw as Partial<SaveFile> & { completed?: unknown };
  const source =
    obj.progress && typeof obj.progress === 'object'
      ? (obj.progress as Partial<ProgressState>)
      : (obj as Partial<ProgressState>);

  const completed: Record<string, number> = {};
  const rawCompleted = source.completed;
  if (rawCompleted && typeof rawCompleted === 'object') {
    for (const [id, ts] of Object.entries(
      rawCompleted as Record<string, unknown>,
    )) {
      // loose validation: keep ids from custom courses and old saves
      if (isValidTaskId(id) && typeof ts === 'number' && isFinite(ts)) {
        completed[id] = ts;
      }
    }
  }

  if (Object.keys(completed).length === 0) {
    throw new Error('В файле нет ни одной задачи VIGOR.');
  }

  const courses = Array.isArray(obj.courses)
    ? obj.courses.filter(
        (c): c is Course =>
          Boolean(c) &&
          typeof c === 'object' &&
          typeof (c as Course).id === 'string' &&
          typeof (c as Course).title === 'string' &&
          Array.isArray((c as Course).blocks),
      )
    : [];

  return {
    progress: {
      version: SCHEMA,
      completed,
      lastLessonId:
        typeof source.lastLessonId === 'string' ? source.lastLessonId : null,
      createdAt:
        typeof source.createdAt === 'number' && isFinite(source.createdAt)
          ? source.createdAt
          : Date.now(),
    },
    exportedAt:
      typeof obj.exportedAt === 'number' && isFinite(obj.exportedAt)
        ? obj.exportedAt
        : null,
    courseId: typeof obj.courseId === 'string' ? obj.courseId : null,
    courses,
  };
}

export interface MergeResult {
  state: ProgressState;
  added: number;
}

/** Merge imported progress into current, keeping the earliest timestamps. */
export function mergeProgress(
  current: ProgressState,
  incoming: ProgressState,
): MergeResult {
  const completed: Record<string, number> = { ...current.completed };
  let added = 0;

  for (const [id, ts] of Object.entries(incoming.completed)) {
    if (!isValidTaskId(id)) continue;
    const existing = completed[id];
    if (!existing) {
      completed[id] = ts;
      added += 1;
    } else if (ts < existing) {
      completed[id] = ts;
    }
  }

  return {
    added,
    state: {
      version: current.version,
      completed,
      lastLessonId: current.lastLessonId ?? incoming.lastLessonId,
      createdAt: Math.min(
        current.createdAt || incoming.createdAt,
        incoming.createdAt || current.createdAt,
      ),
    },
  };
}

export interface ExportResult {
  ok: boolean;
  shared: boolean;
  fileName: string;
  uri?: string;
  error?: string;
}

/**
 * Export progress to a JSON file in the app folder and open the share sheet.
 * On the web it falls back to a browser download.
 */
export async function exportSave(
  progress: ProgressState,
  courseId?: string,
  courses?: Course[],
  share = false,
): Promise<ExportResult> {
  const json = serializeSave(progress, courseId, courses);
  const stamp = new Date().toISOString().slice(0, 10);
  const fileName = `vigor-save-${stamp}.json`;

  if (!Capacitor.isNativePlatform()) {
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = EXPORT_NAME;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return { ok: true, shared: false, fileName: EXPORT_NAME };
    } catch (e) {
      return {
        ok: false,
        shared: false,
        fileName,
        error: e instanceof Error ? e.message : 'Не удалось скачать файл.',
      };
    }
  }

  try {
    const written = await Filesystem.writeFile({
      path: fileName,
      data: json,
      directory: Directory.External,
      encoding: Encoding.UTF8,
      recursive: true,
    });

    // stable copy so the user can always find "vigor-save.json" in the app folder
    try {
      await Filesystem.writeFile({
        path: EXPORT_NAME,
        data: json,
        directory: Directory.External,
        encoding: Encoding.UTF8,
        recursive: true,
      });
    } catch {
      /* non-critical */
    }

    let shared = false;
    if (share) {
      try {
        await Share.share({
          title: 'VIGOR — сохранение',
          text: 'Файл прогресса VIGOR',
          url: written.uri,
          dialogTitle: 'Сохранить файл прогресса',
        });
        shared = true;
      } catch {
        /* user dismissed the share sheet */
      }
    }

    return { ok: true, shared, fileName, uri: written.uri };
  } catch (e) {
    return {
      ok: false,
      shared: false,
      fileName,
      error: e instanceof Error ? e.message : 'Не удалось записать файл.',
    };
  }
}

/** Read a picked file (File object from <input type=file>) as text. */
export function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () =>
      reject(new Error('Не удалось прочитать файл.'));
    reader.readAsText(file);
  });
}