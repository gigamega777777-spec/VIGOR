import type { Block, Course, Lesson } from '../data/curriculum';

const MAX_BLOCKS = 100;
const MAX_LESSONS = 1000;
const MAX_TASKS = 20000;

const ROMAN = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
];

function roman(n: number): string {
  return ROMAN[n - 1] ?? String(n);
}

function slugify(input: string, fallback: string): string {
  const s = input
    .toLowerCase()
    .replace(/[^a-z0-9а-яё_-]+/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || fallback;
}

function safeId(raw: unknown, fallback: string): string {
  if (typeof raw === 'string') {
    const s = raw
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);
    if (s) return s;
  }
  return fallback;
}

function asString(raw: unknown, fallback = ''): string {
  return typeof raw === 'string' && raw.trim() ? raw.trim() : fallback;
}

interface RawTaskSource {
  tasks?: unknown;
}
interface RawLessonSource extends RawTaskSource {
  id?: unknown;
  title?: unknown;
}
interface RawBlockSource {
  id?: unknown;
  numeral?: unknown;
  title?: unknown;
  finale?: unknown;
  lessons?: unknown;
}
interface RawCourseSource {
  id?: unknown;
  title?: unknown;
  author?: unknown;
  description?: unknown;
  blocks?: unknown;
}

/**
 * Parse a course JSON file (the same format used for save files, with
 * `kind: "course"` or a raw `{ course: {...} }` / `{...}` object).
 * Throws a Russian Error on invalid input.
 */
export function parseCourseJson(text: string): Course {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Файл курса не является корректным JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Файл курса повреждён.');
  }

  const root = parsed as Record<string, unknown>;
  const rawCourse = (root.course ?? root) as RawCourseSource;

  if (!rawCourse || typeof rawCourse !== 'object') {
    throw new Error('В файле нет объекта курса.');
  }

  const title = asString(rawCourse.title);
  if (!title) {
    throw new Error('В курсе отсутствует обязательное поле "title".');
  }

  const rawBlocks = rawCourse.blocks;
  if (!Array.isArray(rawBlocks) || rawBlocks.length === 0) {
    throw new Error('В курсе нет блоков (поле "blocks" должно быть массивом).');
  }
  if (rawBlocks.length > MAX_BLOCKS) {
    throw new Error(`Слишком много блоков: максимум ${MAX_BLOCKS}.`);
  }

  const baseId = safeId(rawCourse.id, slugify(title, 'course'));
  const courseId = baseId === 'default' ? `custom-${baseId}` : baseId;

  const usedBlockIds = new Set<string>();
  const usedLessonIds = new Set<string>();
  let taskTotal = 0;
  let lessonNumber = 0;

  const blocks: Block[] = rawBlocks.map((rawBlockInput, blockIndex) => {
    const rawBlock = (rawBlockInput ?? {}) as RawBlockSource;
    const blockTitle = asString(
      rawBlock.title,
      `Блок ${blockIndex + 1}`,
    );

    let blockId = safeId(rawBlock.id, `b${blockIndex + 1}`);
    while (usedBlockIds.has(blockId)) blockId = `${blockId}-${blockIndex + 1}`;
    usedBlockIds.add(blockId);

    const rawLessons = Array.isArray(rawBlock.lessons)
      ? rawBlock.lessons
      : [];
    if (rawLessons.length > MAX_LESSONS) {
      throw new Error(`Слишком много уроков в блоке: максимум ${MAX_LESSONS}.`);
    }

    const lessons: Lesson[] = rawLessons.map((rawLessonInput, lessonIndex) => {
      const rawLesson = (rawLessonInput ?? {}) as RawLessonSource;
      const lessonTitle = asString(
        rawLesson.title,
        `Урок ${lessonIndex + 1}`,
      );

      let lessonId = safeId(rawLesson.id, `l${lessonIndex + 1}`);
      while (usedLessonIds.has(`${blockId}/${lessonId}`)) {
        lessonId = `${lessonId}-${lessonIndex + 1}`;
      }
      usedLessonIds.add(`${blockId}/${lessonId}`);

      const rawTasks = Array.isArray(rawLesson.tasks) ? rawLesson.tasks : [];
      const tasks = rawTasks
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim());

      taskTotal += tasks.length;
      if (taskTotal > MAX_TASKS) {
        throw new Error(`Слишком много задач: максимум ${MAX_TASKS}.`);
      }

      lessonNumber += 1;

      return {
        id: lessonId,
        number: lessonNumber,
        title: lessonTitle,
        tasks: tasks.map((text, taskIndex) => ({
          id: `${courseId}::${blockId}::${lessonId}::${taskIndex}`,
          text,
        })),
      };
    });

    return {
      id: blockId,
      numeral: asString(rawBlock.numeral, roman(blockIndex + 1)),
      title: blockTitle,
      finale: asString(rawBlock.finale) || undefined,
      lessons,
    };
  });

  if (taskTotal === 0) {
    throw new Error('В курсе нет ни одной задачи.');
  }

  return {
    id: courseId,
    title,
    author: asString(rawCourse.author) || undefined,
    description: asString(rawCourse.description) || undefined,
    blocks,
    builtIn: false,
  };
}

/** Minimal structural check used when loading courses from localStorage. */
export function isCourseLike(value: unknown): value is Course {
  if (!value || typeof value !== 'object') return false;
  const c = value as Partial<Course>;
  return (
    typeof c.id === 'string' &&
    typeof c.title === 'string' &&
    Array.isArray(c.blocks) &&
    c.blocks.length > 0
  );
}