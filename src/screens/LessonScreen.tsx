import type { Block, Lesson } from '../data/curriculum';
import { lessonDoneCount } from '../data/curriculum';
import { TaskItem } from '../components/TaskItem';

interface LessonScreenProps {
  block: Block;
  lesson: Lesson;
  completed: Record<string, number>;
  onBack: () => void;
  onToggle: (taskId: string) => void;
  onSetMany: (taskIds: string[], done: boolean) => void;
  onPrev: (() => void) | null;
  onNext: (() => void) | null;
}

export function LessonScreen({
  block,
  lesson,
  completed,
  onBack,
  onToggle,
  onSetMany,
  onPrev,
  onNext,
}: LessonScreenProps) {
  const total = lesson.tasks.length;
  const done = lessonDoneCount(lesson, completed);
  const ratio = total === 0 ? 0 : done / total;
  const allDone = total > 0 && done === total;
  const taskIds = lesson.tasks.map((t) => t.id);

  return (
    <div className="screen">
      <header className="sub-header">
        <button
          type="button"
          className="icon-btn"
          onClick={onBack}
          aria-label="Назад"
        >
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path
              d="M15 5 8 12l7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="sub-header__title">
          <span className="sub-header__eyebrow">
            Блок {block.numeral} · Урок {lesson.number}
          </span>
          <h1>{lesson.title}</h1>
        </div>
      </header>

      <div className={`lesson-progress ${allDone ? 'is-complete' : ''}`}>
        <div className="lesson-progress__top">
          <span>
            {done} / {total} задач
          </span>
          <span className="lesson-progress__pct">
            {Math.round(ratio * 100)}%
          </span>
        </div>
        <div className="lesson-progress__bar">
          <span
            className="lesson-progress__fill"
            style={{ width: `${Math.round(ratio * 100)}%` }}
          />
        </div>
      </div>

      <div className="task-list">
        {lesson.tasks.map((task, i) => (
          <TaskItem
            key={task.id}
            task={task}
            index={i}
            done={Boolean(completed[task.id])}
            onToggle={onToggle}
          />
        ))}
      </div>

      {allDone ? (
        <div className="lesson-complete-banner">
          <span className="lesson-complete-banner__icon">✓</span>
          <div>
            <strong>Урок пройден</strong>
            <span>Все задачи отмечены. Двигайся дальше.</span>
          </div>
        </div>
      ) : null}

      <div className="lesson-actions">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onSetMany(taskIds, !allDone)}
        >
          {allDone ? 'Снять все галочки' : 'Отметить всё'}
        </button>
      </div>

      <div className="lesson-nav">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={onPrev ?? undefined}
          disabled={!onPrev}
        >
          ← Назад
        </button>
        <button
          type="button"
          className="btn btn--primary"
          onClick={onNext ?? undefined}
          disabled={!onNext}
        >
          Дальше →
        </button>
      </div>
    </div>
  );
}