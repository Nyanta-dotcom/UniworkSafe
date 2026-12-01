import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { MIN_HOURLY_WAGE } from '../../lib/calc';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatVND } from '../../lib/format';
import { CATEGORIES, CATEGORY_LABELS } from '../../lib/categories';
import { MAX_JOB_IMAGES } from '../../server/marketing';
import type { JobCategory, JobDraft, Shift } from '../../types';
import { useMediaUpload } from '../profile/MediaLibrary';
import MediaImage from '../ui/MediaImage';
import Field from '../ui/Field';
import Modal from '../ui/Modal';

const FORM_ID = 'post-job-form';

export default function PostJobModal({ onClose, onPosted }: { onClose: () => void; onPosted: () => void }) {
  const { run, notify } = useApp();
  const { me, settings, media } = useRecruiter();
  const upload = useMediaUpload();
  const defaults = settings.jobDefaults;
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<JobDraft>({
    title: '',
    wageMin: defaults.wageMin,
    wageMax: defaults.wageMax,
    shifts: [{ label: 'Ca chiều', start: '13:00', end: '17:00' }],
    address: me.address,
    distanceKm: me.distanceKm,
    zeroDeposit: defaults.zeroDeposit,
    examFlexible: defaults.examFlexible,
    microTask: defaults.microTask,
    category: 'fnb',
    imageIds: [],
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
        <Field label="Loại việc (tệp sinh viên sẽ thấy tin)" className="sm:col-span-2">
          {(props) => (
            <select {...props} className="input" value={draft.category} onChange={(e) => set('category', e.target.value as JobCategory)}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          )}
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="label">
            Ảnh của tin ({draft.imageIds.length}/{MAX_JOB_IMAGES}), ảnh đầu tiên làm ảnh bìa
          </legend>
          <div className="flex flex-wrap gap-2">
            {media.map((item) => {
              const picked = draft.imageIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={picked}
                  aria-label={item.caption || 'Ảnh của cơ sở'}
                  disabled={!picked && draft.imageIds.length >= MAX_JOB_IMAGES}
                  onClick={() => set('imageIds', picked ? draft.imageIds.filter((id) => id !== item.id) : [...draft.imageIds, item.id])}
                  className={`overflow-hidden rounded border-2 disabled:opacity-40 ${picked ? 'border-brand' : 'border-transparent'}`}
                >
                  <MediaImage src={item.src} alt="" className="h-16 w-24" />
                </button>
              );
            })}
            <label className="flex h-[68px] w-24 cursor-pointer items-center justify-center rounded border border-dashed border-slate-400 text-center text-xs text-muted hover:border-brand">
              Tải ảnh mới
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const item = await upload(file, 'poster');
                  if (item) setDraft((d) => (d.imageIds.length < MAX_JOB_IMAGES ? { ...d, imageIds: [...d.imageIds, item.id] } : d));
                }}
              />
            </label>
          </div>
        </fieldset>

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
