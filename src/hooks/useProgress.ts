import { useCallback, useRef, useState } from 'react';
import { isValidTaskId } from '../data/curriculum';

const STORAGE_KEY = 'vigor.progress.v1';
const SCHEMA_VERSION = 1;

export interface ProgressState {
  version: number;
  /** taskId -> timestamp (ms) when it was completed */
  completed: Record<string, number>;
  /** last opened lesson id, used by "Продолжить" */
  lastLessonId: string | null;
  createdAt: number;
}

function initialState(): ProgressState {
  return {
    version: SCHEMA_VERSION,
    completed: {},
    lastLessonId: null,
    createdAt: Date.now(),
  };
}

/**
 * Defensive loader: never throws, drops malformed entries and unknown task ids,
 * and migrates older/partial payloads instead of resetting the user's progress.
 */
function load(): ProgressState {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(STORAGE_KEY)
        : null;
    if (!raw) return initialState();

    const parsed = JSON.parse(raw) as Partial<ProgressState> | null;
    if (!parsed || typeof parsed !== 'object') return initialState();

    const completed: Record<string, number> = {};
    const source = parsed.completed;
    if (source && typeof source === 'object') {
      for (const [id, ts] of Object.entries(source)) {
        if (isValidTaskId(id) && typeof ts === 'number' && isFinite(ts)) {
          completed[id] = ts;
        }
      }
    }

    return {
      version: SCHEMA_VERSION,
      completed,
      lastLessonId:
        typeof parsed.lastLessonId === 'string' ? parsed.lastLessonId : null,
      createdAt:
        typeof parsed.createdAt === 'number' && isFinite(parsed.createdAt)
          ? parsed.createdAt
          : Date.now(),
    };
  } catch {
    return initialState();
  }
}

function save(state: ProgressState): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    /* quota / private mode — ignore, in-memory state still works */
  }
}

export interface ProgressApi {
  state: ProgressState;
  isDone: (taskId: string) => boolean;
  toggleTask: (taskId: string) => void;
  setManyTasks: (taskIds: string[], done: boolean) => void;
  setLastLesson: (lessonId: string | null) => void;
  importProgress: (incoming: ProgressState) => number;
  reset: () => void;
}

export function useProgress(): ProgressApi {
  const [state, setState] = useState<ProgressState>(load);
  const ref = useRef<ProgressState>(state);

  const commit = useCallback((next: ProgressState) => {
    ref.current = next;
    save(next); // synchronous write: survives an immediate app close
    setState(next);
  }, []);

  const toggleTask = useCallback(
    (taskId: string) => {
      if (!isValidTaskId(taskId)) return;
      const current = ref.current;
      const completed = { ...current.completed };
      if (completed[taskId]) {
        delete completed[taskId];
      } else {
        completed[taskId] = Date.now();
      }
      commit({ ...current, completed });
    },
    [commit],
  );

  const setManyTasks = useCallback(
    (taskIds: string[], done: boolean) => {
      const current = ref.current;
      const completed = { ...current.completed };
      const now = Date.now();
      let changed = false;
      for (const id of taskIds) {
        if (!isValidTaskId(id)) continue;
        if (done && !completed[id]) {
          completed[id] = now;
          changed = true;
        } else if (!done && completed[id]) {
          delete completed[id];
          changed = true;
        }
      }
      if (changed) commit({ ...current, completed });
    },
    [commit],
  );

  const setLastLesson = useCallback(
    (lessonId: string | null) => {
      if (ref.current.lastLessonId === lessonId) return;
      commit({ ...ref.current, lastLessonId: lessonId });
    },
    [commit],
  );

  const importProgress = useCallback(
    (incoming: ProgressState) => {
      const current = ref.current;
      const completed = { ...current.completed };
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
      commit({
        version: SCHEMA_VERSION,
        completed,
        lastLessonId: current.lastLessonId ?? incoming.lastLessonId,
        createdAt: Math.min(
          current.createdAt || incoming.createdAt,
          incoming.createdAt || current.createdAt,
        ),
      });
      return added;
    },
    [commit],
  );

  const reset = useCallback(() => {
    commit(initialState());
  }, [commit]);

  const isDone = useCallback(
    (taskId: string) => Boolean(state.completed[taskId]),
    [state.completed],
  );

  return {
    state,
    isDone,
    toggleTask,
    setManyTasks,
    setLastLesson,
    importProgress,
    reset,
  };
}