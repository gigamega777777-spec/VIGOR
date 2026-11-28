import type { Block } from '../data/curriculum';
import { blockDoneCount, blockTasks } from '../data/curriculum';
import { ProgressRing } from './ProgressRing';

interface BlockCardProps {
  block: Block;
  completed: Record<string, number>;
  onOpen: (blockId: string) => void;
}

export function BlockCard({ block, completed, onOpen }: BlockCardProps) {
  const total = blockTasks(block).length;
  const done = blockDoneCount(block, completed);
  const ratio = total === 0 ? 0 : done / total;
  const complete = total > 0 && done === total;

  return (
    <button
      type="button"
      className={`block-card ${complete ? 'is-complete' : ''}`}
      onClick={() => onOpen(block.id)}
    >
      <span className="block-card__numeral">{block.numeral}</span>
      <span className="block-card__body">
        <span className="block-card__title">{block.title}</span>
        <span className="block-card__meta">
          {block.lessons.length} уроков · {done}/{total} задач
        </span>
      </span>
      <ProgressRing value={ratio} size={46} stroke={5}>
        <span className="block-card__pct">{Math.round(ratio * 100)}%</span>
      </ProgressRing>
    </button>
  );
}