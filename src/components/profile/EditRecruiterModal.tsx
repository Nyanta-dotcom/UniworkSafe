import { useState, type FormEvent } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { isValidVNPhone } from '../../lib/validation';
import type { Employer } from '../../types';
import Field from '../ui/Field';
import Modal from '../ui/Modal';

const FORM_ID = 'edit-recruiter-form';

type TextKey = 'name' | 'managerName' | 'phone' | 'category' | 'address';

export default function EditRecruiterModal({ onClose }: { onClose: () => void }) {
  const { run, notify } = useApp();
  const { me } = useRecruiter();
  const [form, setForm] = useState<Employer>(me);
  const [commitments, setCommitments] = useState(me.commitments.join('\n'));
  const [submitted, setSubmitted] = useState(false);

  const errors: Partial<Record<TextKey, string>> = {
    name: form.name.trim() ? undefined : ERROR_MESSAGES.NAME_REQUIRED,
    managerName: form.managerName.trim() ? undefined : ERROR_MESSAGES.NAME_REQUIRED,
    phone: isValidVNPhone(form.phone) ? undefined : ERROR_MESSAGES.INVALID_PHONE,
    address: form.address.trim() ? undefined : ERROR_MESSAGES.ADDRESS_REQUIRED,
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const result = await run('updateEmployerProfile', {
      ...form,
      commitments: commitments
        .split('\n')
        .map((c) => c.trim())
        .filter((c, i, list) => c && list.indexOf(c) === i),
    });
    if (!result.ok) return;
    notify('Đã lưu thông tin cơ sở.');
    onClose();
  };

  const input = (key: TextKey, label: string, className?: string) => (
    <Field label={label} className={className} error={submitted || key === 'phone' ? errors[key] : undefined}>
      {(props) => <input {...props} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
    </Field>
  );

  return (
    <Modal
      title="Chỉnh sửa thông tin cơ sở"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-neutral" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" form={FORM_ID} className="btn-primary">
            Lưu thông tin
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={submit} className="grid gap-3 sm:grid-cols-2" noValidate>
        {input('name', 'Tên cơ sở')}
        {input('category', 'Ngành hàng')}
        {input('managerName', 'Người quản lý')}
        {input('phone', 'Điện thoại / Hotline')}
        {input('address', 'Địa chỉ', 'sm:col-span-2')}
        <Field label="Khoảng cách tới trường (km)">
          {(props) => (
            <input
              {...props}
              type="number"
              min={0}
              step={0.05}
              className="input"
              value={form.distanceKm}
              onChange={(e) => setForm({ ...form, distanceKm: Math.max(0, Number(e.target.value)) })}
            />
          )}
        </Field>
        <Field label="Cam kết (mỗi dòng một cam kết)" className="sm:col-span-2">
          {(props) => <textarea {...props} rows={4} className="input" value={commitments} onChange={(e) => setCommitments(e.target.value)} />}
        </Field>
      </form>
    </Modal>
  );
}
