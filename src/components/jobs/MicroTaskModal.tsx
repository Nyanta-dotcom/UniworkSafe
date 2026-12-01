import { useState } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { availabilitySnapshot, daysFittingShift } from '../../lib/calc';
import { daysUntil, formatDate, formatVND } from '../../lib/format';
import { APPLICATION_BOOST_PRICE } from '../../lib/promotion';
import type { Job } from '../../types';
import Field from '../ui/Field';
import Modal from '../ui/Modal';
import { STATUS_META } from './status';

const MIN_LENGTH = 30;

export default function MicroTaskModal({ job, onClose }: { job: Job; onClose: () => void }) {
  const { run, notify, employerById, availableHours } = useApp();
  const { data, applications, settings, promotions, walletBalance } = useStudent();
  const { navigate } = useApp();
  const existing = applications.find((a) => a.jobId === job.id);
  const boosted = promotions.some((p) => p.target.type === 'application' && p.target.applicationId === existing?.id);

  const boost = async () => {
    if (!existing) return;
    const result = await run('boostApplication', { applicationId: existing.id });
    notify(result.ok ? 'Bài của bạn đã được ưu tiên.' : ERROR_MESSAGES[result.error], result.ok ? 'success' : 'error');
  };
  const [answer, setAnswer] = useState('');
  const [shifts, setShifts] = useState<string[]>([]);
  const [shareSchedule, setShareSchedule] = useState(settings.shareScheduleByDefault);
  const upcomingExams = data.exams.filter((e) => daysUntil(e.date) >= 0).length;
  const freeDays = availabilitySnapshot(data.timetable);
  const fitWarning = shifts
    .map((label) => job.shifts.find((s) => s.label === label))
    .filter((s): s is NonNullable<typeof s> => Boolean(s) && daysFittingShift(s!, freeDays).length === 0)
    .map((s) => s.label);

  const length = answer.trim().length;
  const missing = [
    length < MIN_LENGTH ? `viết thêm ${MIN_LENGTH - length} ký tự` : '',
    shifts.length === 0 ? 'chọn ít nhất một ca' : '',
  ].filter(Boolean);

  const submit = async () => {
    const result = await run('submitApplication', { jobId: job.id, answer, preferredShifts: shifts, shareSchedule });
    if (!result.ok) {
      notify(ERROR_MESSAGES[result.error], 'error');
      return;
    }
    notify('Đã nộp bài. Cơ sở sẽ xem và phản hồi.');
    onClose();
  };

  const toggleShift = (label: string) =>
    setShifts((list) => (list.includes(label) ? list.filter((s) => s !== label) : [...list, label]));

  return (
    <Modal
      title={existing ? 'Bài bạn đã nộp' : 'Xử lý tình huống & Ứng tuyển'}
      onClose={onClose}
      footer={
        existing ? (
          <>
            {boosted ? (
              <span className="chip-warn mr-auto self-center">Bài đang được ưu tiên</span>
            ) : (
              existing.status === 'pending' && (
                <button
                  type="button"
                  className="btn-outline mr-auto"
                  disabled={walletBalance < APPLICATION_BOOST_PRICE}
                  title="Ví demo, không trừ tiền thật"
                  onClick={() => void boost()}
                >
                  Ưu tiên bài nộp, {formatVND(APPLICATION_BOOST_PRICE)} (demo)
                </button>
              )
            )}
            <button
              type="button"
              className="btn-neutral"
              onClick={() => {
                onClose();
                navigate('messages', { type: 'conversation', applicationId: existing.id });
              }}
            >
              Nhắn cơ sở
            </button>
            <button type="button" className="btn-primary" onClick={onClose}>
              Đóng
            </button>
          </>
        ) : (
          <>
            {missing.length > 0 && <p className="mr-auto self-center text-xs text-muted">Còn cần: {missing.join(', ')}.</p>}
            <button type="button" className="btn-neutral" onClick={onClose}>
              Hủy
            </button>
            <button type="button" className="btn-primary" disabled={missing.length > 0} onClick={() => void submit()}>
              Nộp bài
            </button>
          </>
        )
      }
    >
      <p className="text-sm font-semibold">{job.title}</p>
      <p className="text-[13px] text-muted">{employerById(job.employerId)?.name}</p>
      <div className="mt-3 border-l-2 border-brand bg-slate-50 px-3 py-2 text-sm leading-6">{job.microTask}</div>

      {existing ? (
        <div className="mt-4 space-y-3 text-sm">
          <p className="whitespace-pre-wrap leading-6">{existing.answer}</p>
          <p className="text-muted">Ca mong muốn: {existing.preferredShifts.join(', ')}</p>
          <p className="text-muted">
            {existing.availability
              ? `Đã gửi kèm lịch rảnh và ${existing.exams?.length ?? 0} lịch thi.`
              : 'Không gửi kèm lịch rảnh.'}
          </p>
          <p className="flex items-center gap-2 text-muted">
            Nộp ngày {formatDate(existing.createdAt)}
            <span className={STATUS_META[existing.status].chip}>{STATUS_META[existing.status].label}</span>
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <Field label="Cách bạn xử lý" hint={`${length} ký tự (tối thiểu ${MIN_LENGTH})`}>
            {(props) => (
              <textarea
                {...props}
                rows={5}
                className="input resize-y"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Viết câu bạn sẽ nói và các bước bạn làm."
              />
            )}
          </Field>
          <fieldset>
            <legend className="label">Ca mong muốn</legend>
            <div className="flex flex-wrap gap-2">
              {job.shifts.map((shift) => (
                <label key={shift.label} className="flex cursor-pointer items-center gap-2 rounded border border-line px-3 py-2 text-sm">
                  <input type="checkbox" checked={shifts.includes(shift.label)} onChange={() => toggleShift(shift.label)} />
                  {shift.label} ({shift.start} - {shift.end})
                </label>
              ))}
            </div>
            {fitWarning.length > 0 && (
              <p className="mt-1 text-xs text-amber-700">
                {fitWarning.join(', ')} chưa nằm trong khung rảnh nào trên Lịch an toàn của bạn.
              </p>
            )}
          </fieldset>
          <label className="flex items-start gap-2 rounded border border-line p-3 text-sm">
            <input type="checkbox" className="mt-0.5" checked={shareSchedule} onChange={(e) => setShareSchedule(e.target.checked)} />
            <span>
              Gửi kèm lịch rảnh ({availableHours} giờ/tuần) và {upcomingExams} lịch thi sắp tới
              <span className="block text-xs text-muted">Cơ sở dùng để xếp ca và tránh mùa thi của bạn.</span>
            </span>
          </label>
        </div>
      )}
    </Modal>
  );
}
