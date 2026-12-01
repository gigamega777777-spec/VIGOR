import { useCallback, useRef, useState } from 'react';
import {
  DEFAULT_COURSE,
  DEFAULT_COURSE_ID,
  type Course,
} from '../data/curriculum';
import { isCourseLike } from '../lib/courseFile';

const STORAGE_KEY = 'vigor.courses.v1';

interface CoursesState {
  activeId: string;
  courses: Course[];
}

function initialState(): CoursesState {
  return { activeId: DEFAULT_COURSE_ID, courses: [] };
}

function load(): CoursesState {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(STORAGE_KEY)
        : null;
    if (!raw) return initialState();

    const parsed = JSON.parse(raw) as Partial<CoursesState> | null;
    if (!parsed || typeof parsed !== 'object') return initialState();

    const courses = Array.isArray(parsed.courses)
      ? parsed.courses.filter(isCourseLike).filter((c) => c.id !== DEFAULT_COURSE_ID)
      : [];

    const activeId =
      typeof parsed.activeId === 'string' ? parsed.activeId : DEFAULT_COURSE_ID;

    return {
      activeId:
        activeId === DEFAULT_COURSE_ID || courses.some((c) => c.id === activeId)
          ? activeId
          : DEFAULT_COURSE_ID,
      courses,
    };
  } catch {
    return initialState();
  }
}

function save(state: CoursesState): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    /* ignore */
  }
}

export interface CoursesApi {
  activeCourse: Course;
  activeId: string;
  courses: Course[];
  setActive: (id: string) => void;
  importCourse: (course: Course) => void;
  removeCourse: (id: string) => void;
}

export function useCourses(): CoursesApi {
  const [state, setState] = useState<CoursesState>(load);
  const ref = useRef(state);

  const commit = useCallback((next: CoursesState) => {
    ref.current = next;
    save(next);
    setState(next);
  }, []);

  const setActive = useCallback(
    (id: string) => {
      const current = ref.current;
      if (id !== DEFAULT_COURSE_ID && !current.courses.some((c) => c.id === id)) {
        return;
      }
      if (current.activeId === id) return;
      commit({ ...current, activeId: id });
    },
    [commit],
  );

  const importCourse = useCallback(
    (course: Course) => {
      const current = ref.current;
      const exists = current.courses.some((c) => c.id === course.id);
      const courses = exists
        ? current.courses.map((c) => (c.id === course.id ? course : c))
        : [...current.courses, course];
      commit({ activeId: course.id, courses });
    },
    [commit],
  );

  const removeCourse = useCallback(
    (id: string) => {
      if (id === DEFAULT_COURSE_ID) return;
      const current = ref.current;
      const courses = current.courses.filter((c) => c.id !== id);
      commit({
        courses,
        activeId: current.activeId === id ? DEFAULT_COURSE_ID : current.activeId,
      });
    },
    [commit],
  );

  const activeCourse =
    state.activeId === DEFAULT_COURSE_ID
      ? DEFAULT_COURSE
      : state.courses.find((c) => c.id === state.activeId) ?? DEFAULT_COURSE;

  return {
    activeCourse,
    activeId: state.activeId,
    courses: state.courses,
    setActive,
    importCourse,
    removeCourse,
  };
}