import clsx from 'clsx';
import { CalendarCheck, CalendarX } from 'lucide-react';
import { useRecruiter } from '../../context/AppContext';
import { EXAM_NOTICE_DAYS, availableHoursOf, dayShort, daysFittingShift } from '../../lib/calc';
import { daysUntil, formatDay } from '../../lib/format';
import type { Application, Job } from '../../types';
import { examCountdown } from '../schedule/ExamSchedule';

/** Lịch rảnh và lịch thi ứng viên gửi kèm, đối chiếu với ca mong muốn. */
export default function ApplicantSchedule({ application, job }: { application: Application; job: Job }) {
  const { availability, exams } = application;
  const lookahead = useRecruiter().settings.examLookaheadDays;

  if (!availability) {
    return <p className="mt-2 text-[13px] text-muted">Ứng viên không gửi kèm lịch rảnh và lịch thi.</p>;
  }

  const upcoming = (exams ?? []).filter((e) => daysUntil(e.date) >= 0);
  const soon = upcoming.filter((e) => daysUntil(e.date) <= lookahead);

  return (
    <div className="mt-3 grid gap-3 rounded-lg border border-line p-3 sm:grid-cols-2">
      <div>
        <p className="text-xs font-semibold">Lịch rảnh ({Math.round(availableHoursOf(availability))} giờ/tuần)</p>
        <ul className="mt-1 space-y-0.5 text-[13px]">
          {availability.map((d) => (
            <li key={d.day}>
              <span className="inline-block w-8 font-medium">{dayShort(d.day)}</span>
              {d.ranges.join(', ')}
            </li>
          ))}
        </ul>
        <ul className="mt-2 space-y-1">
          {application.preferredShifts.map((label) => {
            const shift = job.shifts.find((s) => s.label === label);
            if (!shift) return null;
            const days = daysFittingShift(shift, availability);
            const fits = days.length > 0;
            return (
              <li key={label} className={clsx('flex items-start gap-1.5 text-xs', fits ? 'text-emerald-700' : 'text-amber-800')}>
                {fits ? <CalendarCheck size={14} className="shrink-0" /> : <CalendarX size={14} className="shrink-0" />}
                {fits
                  ? `${label} (${shift.start} - ${shift.end}) xếp được vào ${days.map(dayShort).join(', ')}`
                  : `${label} (${shift.start} - ${shift.end}) không trùng khung rảnh nào, cần trao đổi lại`}
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <p className="text-xs font-semibold">Lịch thi sắp tới</p>
        {upcoming.length === 0 ? (
          <p className="mt-1 text-[13px] text-muted">Không có lịch thi đã khai báo.</p>
        ) : (
          <ul className="mt-1 space-y-1">
            {upcoming.map((exam) => {
              const countdown = examCountdown(exam.date);
              return (
                <li key={exam.id} className="flex flex-wrap items-center gap-x-2 text-[13px]">
                  <span>
                    {exam.subject}, {formatDay(exam.date)}
                  </span>
                  <span className={countdown.className}>{countdown.text}</span>
                </li>
              );
            })}
          </ul>
        )}
        {soon.length > 0 && (
          <p className="mt-2 text-xs text-amber-800">
            Có lịch thi trong {lookahead} ngày tới. Nên tránh xếp ca sát ngày thi; sinh viên được đổi ca nếu báo trước{' '}
            {EXAM_NOTICE_DAYS} ngày (Điều 4).
          </p>
        )}
      </div>
    </div>
  );
}
