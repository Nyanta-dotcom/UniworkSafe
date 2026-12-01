import clsx from 'clsx';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  label: string;
  size?: number;
}

const STARS = [1, 2, 3, 4, 5];

export default function StarRating({ value, onChange, label, size = 14 }: StarRatingProps) {
  const color = (star: number) =>
    star <= Math.round(value) ? 'fill-amber-500 text-amber-500' : 'fill-transparent text-slate-300';

  if (!onChange) {
    return (
      <span className="inline-flex gap-0.5" role="img" aria-label={`${label}: ${value.toFixed(1)} trên 5`}>
        {STARS.map((star) => (
          <Star key={star} size={size} className={color(star)} />
        ))}
      </span>
    );
  }

  return (
    <span className="inline-flex" role="group" aria-label={label}>
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          className="rounded p-0.5"
          aria-label={`${label}: ${star} sao`}
          aria-pressed={value === star}
          onClick={() => onChange(star)}
        >
          <Star size={22} className={clsx(color(star))} />
        </button>
      ))}
    </span>
  );
}
