import clsx from 'clsx';
import { Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { EXAM_NOTICE_DAYS } from '../../lib/calc';
import { ERROR_MESSAGES } from '../../lib/errors';
import { daysUntil, formatDay, todayInputValue } from '../../lib/format';
import Field from '../ui/Field';

export function examCountdown(date: string): { text: string; className: string } {
  const days = daysUntil(date);
  if (days < 0) return { text: 'Đã thi', className: 'chip-neutral' };
  if (days === 0) return { text: 'Hôm nay', className: 'chip-danger' };
  if (days < EXAM_NOTICE_DAYS) return { text: `Còn ${days} ngày`, className: 'chip-danger' };
  return { text: `Còn ${days} ngày`, className: days <= 14 ? 'chip-warn' : 'chip-neutral' };
}

export default function ExamSchedule() {
  const { run, notify } = useApp();
  const { data } = useStudent();
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await run('addExam', { subject, date });
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      return;
    }
    setSubject('');
    setDate('');
    setError('');
    notify(`Đã thêm lịch thi ${result.data.subject}.`);
  };

  const urgent = data.exams.filter((e) => {
    const days = daysUntil(e.date);
    return days >= 0 && days < EXAM_NOTICE_DAYS;
  });

  return (
    <section className="card p-4">
      <h2 className="text-base font-semibold">Lịch thi</h2>
      <p className="text-[13px] text-muted">
        Lịch thi được gửi kèm bài ứng tuyển để cơ sở xếp ca trước. Theo thỏa thuận, cần báo đổi ca trước ít nhất{' '}
        {EXAM_NOTICE_DAYS} ngày.
      </p>

      <form onSubmit={submit} className="mt-3 flex flex-wrap items-end gap-2" noValidate>
        <Field label="Môn thi" className="min-w-0 flex-1 basis-48">
          {(props) => (
            <input {...props} className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Giải tích 1" />
          )}
        </Field>
        <Field label="Ngày thi">
          {(props) => (
            <input {...props} type="date" min={todayInputValue()} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          )}
        </Field>
        <button type="submit" className="btn-outline">
          Thêm lịch thi
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {urgent.length > 0 && (
        <p className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {urgent.map((e) => e.subject).join(', ')} thi trong vòng {EXAM_NOTICE_DAYS} ngày. Hãy báo cơ sở ngay để đổi ca.
        </p>
      )}

      {data.exams.length === 0 ? (
        <p className="mt-3 text-[13px] text-muted">Chưa có lịch thi. Thêm môn thi sắp tới để cơ sở biết trước.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {data.exams.map((exam) => {
            const countdown = examCountdown(exam.date);
            return (
              <li key={exam.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{exam.subject}</span>
                  <span className="block text-xs text-muted">Ngày {formatDay(exam.date)}</span>
                </span>
                <span className={clsx(countdown.className)}>{countdown.text}</span>
                <button type="button" className="btn-ghost" aria-label={`Xóa lịch thi ${exam.subject}`} onClick={() => void run('removeExam', { id: exam.id })}>
                  <Trash2 size={15} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
