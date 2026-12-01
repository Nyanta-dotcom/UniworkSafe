import { useState, type FormEvent } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { isValidEmail, isValidVNPhone } from '../../lib/validation';
import type { StudentProfile } from '../../types';
import Field from '../ui/Field';
import Modal from '../ui/Modal';

const FORM_ID = 'edit-student-form';

type TextKey = 'fullName' | 'phone' | 'studentId' | 'university' | 'major' | 'email';

export default function EditStudentModal({ onClose }: { onClose: () => void }) {
  const { run, notify } = useApp();
  const { me } = useStudent();
  const [form, setForm] = useState<StudentProfile>(me);
  const [submitted, setSubmitted] = useState(false);

  const errors: Partial<Record<TextKey, string>> = {
    fullName: form.fullName.trim() ? undefined : ERROR_MESSAGES.NAME_REQUIRED,
    phone: isValidVNPhone(form.phone) ? undefined : ERROR_MESSAGES.INVALID_PHONE,
    email: isValidEmail(form.email) ? undefined : ERROR_MESSAGES.INVALID_EMAIL,
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const result = await run('updateStudentProfile', form);
    if (!result.ok) return;
    notify('Đã lưu hồ sơ.');
    onClose();
  };

  const input = (key: TextKey, label: string, type = 'text') => (
    <Field label={label} error={submitted || key === 'phone' ? errors[key] : undefined}>
      {(props) => <input {...props} type={type} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
    </Field>
  );

  return (
    <Modal
      title="Chỉnh sửa hồ sơ"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-neutral" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" form={FORM_ID} className="btn-primary">
            Lưu hồ sơ
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={submit} className="grid gap-3 sm:grid-cols-2" noValidate>
        {input('fullName', 'Họ và tên')}
        {input('phone', 'Số điện thoại', 'tel')}
        {input('studentId', 'Mã số sinh viên')}
        {input('email', 'Email trường', 'email')}
        {input('university', 'Trường')}
        {input('major', 'Ngành học')}
        <Field label="Giới thiệu" className="sm:col-span-2">
          {(props) => <textarea {...props} rows={4} className="input" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />}
        </Field>
      </form>
    </Modal>
  );
}
