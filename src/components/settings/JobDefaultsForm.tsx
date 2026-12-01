import { useState, type FormEvent } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { MIN_HOURLY_WAGE } from '../../lib/calc';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatVND } from '../../lib/format';
import { MICROTASK_MAX } from '../../server/settings';
import type { JobDefaults } from '../../types';
import Field from '../ui/Field';
import { Toggle } from './controls';

/** Giá trị điền sẵn mỗi khi cơ sở mở form "Đăng tin tuyển dụng". */
export default function JobDefaultsForm() {
  const { run, notify } = useApp();
  const { settings } = useRecruiter();
  const [form, setForm] = useState<JobDefaults>(settings.jobDefaults);
  const [error, setError] = useState('');
  const dirty = JSON.stringify(form) !== JSON.stringify(settings.jobDefaults);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await run('updateSettings', { jobDefaults: form });
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      return;
    }
    setError('');
    notify('Đã lưu giá trị mặc định cho tin mới.');
  };

  return (
    <form onSubmit={submit} className="space-y-3 px-6 py-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Lương tối thiểu (đ/giờ)" hint={`Không thấp hơn ${formatVND(MIN_HOURLY_WAGE)}/giờ.`}>
          {(props) => (
            <input
              {...props}
              type="number"
              min={MIN_HOURLY_WAGE}
              step={500}
              className="input"
              value={form.wageMin || ''}
              onChange={(e) => setForm({ ...form, wageMin: Number(e.target.value) })}
            />
          )}
        </Field>
        <Field label="Lương tối đa (đ/giờ)">
          {(props) => (
            <input
              {...props}
              type="number"
              min={MIN_HOURLY_WAGE}
              step={500}
              className="input"
              value={form.wageMax || ''}
              onChange={(e) => setForm({ ...form, wageMax: Number(e.target.value) })}
            />
          )}
        </Field>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>Cam kết 0đ tiền cọc, không thu phí</span>
        <Toggle label="Cam kết 0đ tiền cọc" checked={form.zeroDeposit} onChange={(v) => setForm({ ...form, zeroDeposit: v })} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>Cho đổi ca theo lịch thi</span>
        <Toggle label="Cho đổi ca theo lịch thi" checked={form.examFlexible} onChange={(v) => setForm({ ...form, examFlexible: v })} />
      </div>
      <Field label="Câu hỏi tình huống mẫu" hint={`${form.microTask.length}/${MICROTASK_MAX} ký tự. Để trống nếu muốn viết mới mỗi lần.`}>
        {(props) => (
          <textarea
            {...props}
            rows={3}
            maxLength={MICROTASK_MAX}
            className="input"
            value={form.microTask}
            onChange={(e) => setForm({ ...form, microTask: e.target.value })}
            placeholder="Khách phàn nàn phải chờ lâu, bạn xử lý thế nào?"
          />
        )}
      </Field>
      {error && (
        <p role="alert" className="text-[13px] font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-neutral" disabled={!dirty} onClick={() => setForm(settings.jobDefaults)}>
          Hoàn tác
        </button>
        <button type="submit" className="btn-primary" disabled={!dirty}>
          Lưu mặc định
        </button>
      </div>
    </form>
  );
}
