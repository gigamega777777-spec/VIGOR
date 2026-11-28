import type { Lesson } from '../data/curriculum';
import { lessonDoneCount } from '../data/curriculum';

interface LessonRowProps {
  lesson: Lesson;
  completed: Record<string, number>;
  onOpen: (lessonId: string) => void;
}

export function LessonRow({ lesson, completed, onOpen }: LessonRowProps) {
  const total = lesson.tasks.length;
  const done = lessonDoneCount(lesson, completed);
  const ratio = total === 0 ? 0 : done / total;
  const complete = total > 0 && done === total;
  const started = done > 0 && !complete;

  return (
    <button
      type="button"
      className={`lesson-row ${complete ? 'is-complete' : ''} ${
        started ? 'is-started' : ''
      }`}
      onClick={() => onOpen(lesson.id)}
    >
      <span className="lesson-row__num">
        {complete ? (
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path
              d="M5 12.5 10 17.5 19 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          String(lesson.number)
        )}
      </span>
      <span className="lesson-row__body">
        <span className="lesson-row__title">{lesson.title}</span>
        <span className="lesson-row__bar">
          <span
            className="lesson-row__bar-fill"
            style={{ width: `${Math.round(ratio * 100)}%` }}
          />
        </span>
      </span>
      <span className="lesson-row__count">
        {done}/{total}
      </span>
    </button>
  );
}