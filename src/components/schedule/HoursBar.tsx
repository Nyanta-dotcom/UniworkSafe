import clsx from 'clsx';
import { gpaRisk } from '../../lib/calc';

const BAR = { safe: 'bg-brand', warning: 'bg-amber-500', danger: 'bg-red-600' };
const NOTE = {
  safe: { text: 'Trong mức an toàn cho học tập', color: 'text-emerald-700' },
  warning: { text: 'Gần ngưỡng, cần theo dõi', color: 'text-amber-700' },
  danger: { text: 'Vượt giới hạn giờ làm của bạn', color: 'text-red-700' },
};

export default function HoursBar({ hours, limit }: { hours: number; limit: number }) {
  // Vượt giới hạn cá nhân (Cài đặt) thì báo đỏ, kể cả khi còn dưới 20 giờ.
  const level = hours > limit ? 'danger' : gpaRisk(hours);
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted">Giờ an toàn tuần</span>
        <span className="font-semibold">
          {hours}h / {limit}h
        </span>
      </div>
      <div
        className="mt-1 h-1.5 overflow-hidden rounded-sm bg-slate-200"
        role="progressbar"
        aria-label="Giờ làm trong tuần"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(hours, limit)}
      >
        <div className={clsx('h-full', BAR[level])} style={{ width: `${Math.min(100, (hours / limit) * 100)}%` }} />
      </div>
      <p className={clsx('mt-1 text-xs', NOTE[level].color)}>{NOTE[level].text}</p>
    </div>
  );
}
