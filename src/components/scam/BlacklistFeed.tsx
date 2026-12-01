import { Link2, Phone, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { timeAgo } from '../../lib/format';
import type { BlacklistDraft, BlacklistKind } from '../../types';
import Field from '../ui/Field';
import Modal from '../ui/Modal';

const KINDS: Record<BlacklistKind, { label: string; icon: typeof Phone }> = {
  phone: { label: 'Số điện thoại', icon: Phone },
  fanpage: { label: 'Fanpage / nhóm', icon: Users },
  link: { label: 'Đường dẫn', icon: Link2 },
};

const EMPTY: BlacklistDraft = { kind: 'phone', value: '', reason: '' };
const FORM_ID = 'blacklist-form';

export default function BlacklistFeed() {
  const { run, notify } = useApp();
  const { blacklist } = useStudent();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BlacklistDraft>(EMPTY);
  const [error, setError] = useState('');

  const close = () => {
    setOpen(false);
    setDraft(EMPTY);
    setError('');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await run('reportBlacklist', draft);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      return;
    }
    notify(result.data.reports > 1 ? 'Đã cộng thêm một lượt báo cáo.' : 'Đã gửi báo cáo vào danh sách đen.');
    close();
  };

  return (
    <section className="card">
      <div className="flex items-center justify-between gap-2 px-4 pt-4">
        <h2 className="text-sm font-semibold">Danh sách đen cộng đồng</h2>
        <button type="button" className="btn-outline" onClick={() => setOpen(true)}>
          Báo cáo
        </button>
      </div>
      <ul className="mt-2 max-h-[420px] divide-y divide-line overflow-y-auto">
        {blacklist.map((entry) => {
          const { label, icon: Icon } = KINDS[entry.kind];
          return (
            <li key={entry.id} className="px-4 py-2.5">
              <p className="flex items-center gap-1.5 break-all text-sm font-semibold">
                <Icon size={14} className="shrink-0 text-red-700" aria-label={label} />
                {entry.value}
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-slate-700">{entry.reason}</p>
              <p className="mt-0.5 text-xs text-muted">
                {entry.reports} lượt báo cáo, {timeAgo(entry.createdAt).toLowerCase()}
              </p>
            </li>
          );
        })}
      </ul>

      {open && (
        <Modal
          size="sm"
          title="Báo cáo dấu hiệu lừa đảo"
          onClose={close}
          footer={
            <>
              <button type="button" className="btn-neutral" onClick={close}>
                Hủy
              </button>
              <button type="submit" form={FORM_ID} className="btn-primary">
                Gửi báo cáo
              </button>
            </>
          }
        >
          <form id={FORM_ID} onSubmit={submit} className="space-y-3" noValidate>
            <Field label="Loại thông tin">
              {(props) => (
                <select {...props} className="input" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as BlacklistKind })}>
                  {Object.entries(KINDS).map(([key, { label }]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={KINDS[draft.kind].label}>
              {(props) => <input {...props} className="input" value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} />}
            </Field>
            <Field label="Chuyện gì đã xảy ra?" error={error}>
              {(props) => (
                <textarea {...props} rows={3} className="input" value={draft.reason} onChange={(e) => setDraft({ ...draft, reason: e.target.value })} />
              )}
            </Field>
            <p className="text-xs text-muted">Chỉ báo cáo sự việc bạn trực tiếp gặp phải.</p>
          </form>
        </Modal>
      )}
    </section>
  );
}
