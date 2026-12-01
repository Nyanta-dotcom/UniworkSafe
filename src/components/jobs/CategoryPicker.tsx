import clsx from 'clsx';
import { CATEGORIES, CATEGORY_LABELS } from '../../lib/categories';
import type { JobCategory } from '../../types';

/** Chọn nhiều tệp việc quan tâm. Không chọn tệp nào nghĩa là xem tất cả. */
export default function CategoryPicker({ value, onChange }: { value: JobCategory[]; onChange: (next: JobCategory[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Loại việc quan tâm">
      {CATEGORIES.map((category) => {
        const active = value.includes(category);
        return (
          <button
            key={category}
            type="button"
            aria-pressed={active}
            className={clsx('pill', active && 'pill-active')}
            onClick={() => onChange(active ? value.filter((c) => c !== category) : [...value, category])}
          >
            {CATEGORY_LABELS[category]}
          </button>
        );
      })}
    </div>
  );
}
