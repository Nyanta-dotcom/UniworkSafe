import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { MIN_HOURLY_WAGE } from '../../lib/calc';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatVND } from '../../lib/format';
import type { JobDraft, Shift } from '../../types';
import Field from '../ui/Field';
import Modal from '../ui/Modal';

const FORM_ID = 'post-job-form';

export default function PostJobModal({ onClose, onPosted }: { onClose: () => void; onPosted: () => void }) {
  const { run, notify } = useApp();
  const { me } = useRecruiter();
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<JobDraft>({
    title: '',
    wageMin: 24000,
    wageMax: 27000,
    shifts: [{ label: 'Ca chiều', start: '13:00', end: '17:00' }],
    address: me.address,
    distanceKm: me.distanceKm,
    zeroDeposit: true,
    examFlexible: true,
    microTask: '',
  });

  const set = <K extends keyof JobDraft>(key: K, value: JobDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setShift = (index: number, patch: Partial<Shift>) =>
    set(
      'shifts',
      draft.shifts.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await run('postJob', draft);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      return;
    }
    notify('Đã đăng tin tuyển dụng.');
    onPosted();
    onClose();
  };

  return (
    <Modal
      size="lg"
      title="Đăng tin tuyển dụng"
      onClose={onClose}
      footer={
        <>
          {error && (
            <p role="alert" className="mr-auto self-center text-[13px] font-medium text-red-700">
              {error}
            </p>
          )}
          <button type="button" className="btn-neutral" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" form={FORM_ID} className="btn-primary">
            Đăng tin
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={submit} className="grid gap-3 sm:grid-cols-2" noValidate>
        <Field label="Tiêu đề công việc" className="sm:col-span-2">
          {(props) => (
            <input
              {...props}
              className="input"
              value={draft.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Nhân viên phục vụ ca chiều"
            />
          )}
        </Field>
        <Field label="Lương tối thiểu (đ/giờ)" hint={`Không thấp hơn ${formatVND(MIN_HOURLY_WAGE)}/giờ theo quy định.`}>
          {(props) => (
            <input
              {...props}
              type="number"
              min={MIN_HOURLY_WAGE}
              step={500}
              className="input"
              value={draft.wageMin || ''}
              onChange={(e) => set('wageMin', Number(e.target.value))}
            />
          )}
        </Field>
        <Field label="Lương tối đa (đ/giờ)">
          {(props) => (
            <input
              {...props}
              type="number"
              min={0}
              step={500}
              className="input"
              value={draft.wageMax || ''}
              onChange={(e) => set('wageMax', Number(e.target.value))}
            />
          )}
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="label">Ca làm (kết thúc trước hoặc đúng 22:00)</legend>
          <div className="space-y-2">
            {draft.shifts.map((shift, index) => (
              <div key={index} className="flex flex-wrap items-center gap-2">
                <input
                  className="input min-w-0 flex-1 basis-32"
                  aria-label={`Tên ca ${index + 1}`}
                  value={shift.label}
                  onChange={(e) => setShift(index, { label: e.target.value })}
                />
                <input
                  type="time"
                  className="input !w-32"
                  aria-label={`Giờ bắt đầu ca ${index + 1}`}
                  value={shift.start}
                  onChange={(e) => setShift(index, { start: e.target.value })}
                />
                <input
                  type="time"
                  className="input !w-32"
                  aria-label={`Giờ kết thúc ca ${index + 1}`}
                  value={shift.end}
                  max="22:00"
                  onChange={(e) => setShift(index, { end: e.target.value })}
                />
                <button
                  type="button"
                  className="btn-ghost"
                  aria-label={`Xóa ca ${index + 1}`}
                  disabled={draft.shifts.length === 1}
                  onClick={() =>
                    set(
                      'shifts',
                      draft.shifts.filter((_, i) => i !== index),
                    )
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          {draft.shifts.length < 3 && (
            <button
              type="button"
              className="btn-ghost mt-1"
              onClick={() => set('shifts', [...draft.shifts, { label: `Ca ${draft.shifts.length + 1}`, start: '17:00', end: '21:00' }])}
            >
              <Plus size={15} /> Thêm ca
            </button>
          )}
        </fieldset>

        <Field label="Địa chỉ làm việc">
          {(props) => <input {...props} className="input" value={draft.address} onChange={(e) => set('address', e.target.value)} />}
        </Field>
        <Field label="Khoảng cách tới trường (km)">
          {(props) => (
            <input
              {...props}
              type="number"
              min={0}
              step={0.05}
              className="input"
              value={draft.distanceKm}
              onChange={(e) => set('distanceKm', Math.max(0, Number(e.target.value)))}
            />
          )}
        </Field>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.zeroDeposit} onChange={(e) => set('zeroDeposit', e.target.checked)} />
          Cam kết 0đ tiền cọc, không thu phí
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.examFlexible} onChange={(e) => set('examFlexible', e.target.checked)} />
          Cho đổi ca theo lịch thi
        </label>

        <Field
          label="Câu hỏi tình huống (Micro-Task)"
          hint="Một tình huống thật trong ca làm, trả lời được trong khoảng một phút."
          className="sm:col-span-2"
        >
          {(props) => (
            <textarea
              {...props}
              rows={3}
              className="input"
              value={draft.microTask}
              onChange={(e) => set('microTask', e.target.value)}
              placeholder="Khách phàn nàn phải chờ lâu, bạn xử lý thế nào?"
            />
          )}
        </Field>
      </form>
    </Modal>
  );
}
