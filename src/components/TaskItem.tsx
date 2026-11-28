import type { Task } from '../data/curriculum';

interface TaskItemProps {
  task: Task;
  index: number;
  done: boolean;
  onToggle: (id: string) => void;
}

export function TaskItem({ task, index, done, onToggle }: TaskItemProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      className={`task-item ${done ? 'is-done' : ''}`}
      onClick={() => onToggle(task.id)}
    >
      <span className="task-item__check" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="14" height="14">
          <path
            d="M5 12.5 10 17.5 19 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="task-item__num">{String(index + 1).padStart(2, '0')}</span>
      <span className="task-item__text">{task.text}</span>
    </button>
  );
}