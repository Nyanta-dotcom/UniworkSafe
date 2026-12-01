import clsx from 'clsx';

interface AvatarProps {
  text: string;
  size?: number;
  square?: boolean;
  className?: string;
}

/** Ảnh đại diện bằng chữ cái: tròn cho cá nhân, vuông cho cơ sở. */
export default function Avatar({ text, size = 40, square = false, className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className={clsx(
        'inline-flex shrink-0 select-none items-center justify-center font-semibold',
        square ? 'rounded border border-line bg-slate-100 text-slate-700' : 'rounded-full bg-slate-800 text-white',
        className,
      )}
    >
      {text}
    </span>
  );
}
