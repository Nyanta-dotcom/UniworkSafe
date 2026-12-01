import clsx from 'clsx';
import { IdCard, Lock } from 'lucide-react';
import { useState } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { DAYS, FIRST_HOUR, HOUR_COUNT, WEEKLY_LIMIT, countCells, hourLabel, isNightHour } from '../../lib/calc';
import type { CellState } from '../../types';
import AvailabilityCardModal from './AvailabilityCardModal';

const CELL: Record<CellState, { label: string; mark: string; className: string }> = {
  empty: { label: 'Trống', mark: '', className: 'bg-white hover:bg-slate-100' },
  study: { label: 'Lịch học', mark: 'Học', className: 'bg-slate-600 text-white hover:bg-slate-700' },
  available: { label: 'Có thể làm', mark: 'Làm', className: 'bg-brand text-white hover:bg-brand-dark' },
};

export default function DeadZoneTimetable() {
  const { run, notify, availableHours } = useApp();
  const { data } = useStudent();
  const [cardOpen, setCardOpen] = useState(false);
  const over = availableHours > WEEKLY_LIMIT;
  const studyHours = countCells(data.timetable, 'study');

  return (
    <section className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">Thời gian biểu 7 ngày</h2>
          <p className="text-[13px] text-muted">Bấm vào ô để chuyển: Trống, Lịch học, Có thể làm.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-neutral" onClick={async () => {
              const result = await run('clearTimetable', null);
              if (result.ok) notify('Đã xóa toàn bộ lịch.', 'info');
            }}>
            Xóa lịch
          </button>
          <button type="button" className="btn-primary" disabled={availableHours === 0} onClick={() => setCardOpen(true)}>
            <IdCard size={15} /> Xuất Thẻ Lịch Rảnh
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-1.5">
          <i className="h-3 w-3 rounded-sm bg-slate-600" /> Lịch học ({studyHours} giờ)
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-3 w-3 rounded-sm bg-brand" /> Có thể làm ({availableHours} giờ)
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-3 w-3 rounded-sm border border-red-300 bg-red-100" /> Khóa sau 22:00
        </span>
      </div>

      {over && (
        <p role="alert" className="mt-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700">
          Bạn đang để {availableHours} giờ có thể làm, vượt giới hạn {WEEKLY_LIMIT} giờ/tuần. Hãy bỏ bớt {availableHours - WEEKLY_LIMIT} giờ.
        </p>
      )}

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] table-fixed border-collapse text-xs">
          <thead>
            <tr>
              <th scope="col" className="w-14 py-1 text-left font-medium text-muted">
                Giờ
              </th>
              {DAYS.map((day) => (
                <th key={day.key} scope="col" className="py-1 font-semibold">
                  <abbr title={day.label} className="no-underline">
                    {day.short}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: HOUR_COUNT }, (_, index) => {
              const night = isNightHour(index);
              const time = hourLabel(FIRST_HOUR + index);
              return (
                <tr key={time}>
                  <th scope="row" className={clsx('text-left font-normal', night ? 'font-medium text-red-700' : 'text-muted')}>
                    {time}
                  </th>
                  {DAYS.map((day) => {
                    if (night) {
                      return (
                        <td key={day.key} className="h-6 border border-red-200 bg-red-100 text-center text-red-700">
                          <Lock size={11} className="mx-auto" aria-label={`${day.label} ${time}: khóa nghỉ ngơi`} />
                        </td>
                      );
                    }
                    const cell = CELL[data.timetable[day.key][index]];
                    return (
                      <td key={day.key} className="h-6 border border-line p-0">
                        <button
                          type="button"
                          className={clsx('block h-6 w-full text-[11px] font-medium focus-visible:-outline-offset-2', cell.className)}
                          aria-label={`${day.label} ${time}: ${cell.label}`}
                          onClick={() => void run('toggleCell', { day: day.key, hourIndex: index })}
                        >
                          {cell.mark}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {cardOpen && <AvailabilityCardModal onClose={() => setCardOpen(false)} />}
    </section>
  );
}
