import type { Block } from '../data/curriculum';
import { blockDoneCount, blockTasks } from '../data/curriculum';
import { LessonRow } from '../components/LessonRow';
import { ProgressRing } from '../components/ProgressRing';

interface BlockScreenProps {
  block: Block;
  completed: Record<string, number>;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export function BlockScreen({
  block,
  completed,
  onBack,
  onOpenLesson,
}: BlockScreenProps) {
  const total = blockTasks(block).length;
  const done = blockDoneCount(block, completed);
  const ratio = total === 0 ? 0 : done / total;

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
          <span className="sub-header__eyebrow">Блок {block.numeral}</span>
          <h1>{block.title}</h1>
        </div>
        <ProgressRing value={ratio} size={44} stroke={5}>
          <span className="sub-header__pct">{Math.round(ratio * 100)}%</span>
        </ProgressRing>
      </header>

      <div className="lesson-list">
        {block.lessons.map((lesson) => (
          <LessonRow
            key={lesson.id}
            lesson={lesson}
            completed={completed}
            onOpen={onOpenLesson}
          />
        ))}
      </div>

      {block.finale ? (
        <div className="finale-card">
          <span className="finale-card__badge">FINAL BOSS</span>
          <p>{block.finale}</p>
        </div>
      ) : null}
    </div>
  );
}