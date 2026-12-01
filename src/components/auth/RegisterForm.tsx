import clsx from 'clsx';
import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { useApp } from '../../context/AppContext';
import { ROLE_LABEL } from '../../lib/access';
import { ERROR_MESSAGES } from '../../lib/errors';
import type { RegisterDraft, Role } from '../../types';
import Field from '../ui/Field';

const EMPTY = {
  email: '',
  password: '',
  phone: '',
  fullName: '',
  university: 'VNUK - Đại học Đà Nẵng',
  major: '',
  studentId: '',
  year: '1',
  managerName: '',
  businessName: '',
  category: '',
  address: '',
  distanceKm: '0.5',
};

type Key = keyof typeof EMPTY;

export default function RegisterForm({ initialRole = 'student' }: { initialRole?: Role }) {
  const { register } = useApp();
  const [role, setRole] = useState<Role>(initialRole);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const { email, password, phone } = form;
    const draft: RegisterDraft =
      role === 'student'
        ? {
            role,
            email,
            password,
            phone,
            fullName: form.fullName,
            university: form.university,
            major: form.major,
            studentId: form.studentId,
            year: Number(form.year),
          }
        : {
            role,
            email,
            password,
            phone,
            managerName: form.managerName,
            businessName: form.businessName,
            category: form.category,
            address: form.address,
            distanceKm: Number(form.distanceKm),
          };
    setBusy(true);
    setError('');
    const result = await register(draft);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      setBusy(false);
    }
  };

  const input = (key: Key, label: string, attributes: InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <Field label={label} hint={hint}>
      {(props) => (
        <input {...props} {...attributes} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      )}
    </Field>
  );

  return (
    <form onSubmit={submit} className="mt-4 space-y-3" noValidate>
      <div role="group" aria-label="Loại tài khoản" className="flex gap-2">
        {(['student', 'recruiter'] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={role === key}
            className={clsx('pill flex-1', role === key && 'pill-active')}
            onClick={() => {
              setRole(key);
              setError('');
            }}
          >
            {ROLE_LABEL[key]}
          </button>
        ))}
      </div>

      {role === 'student' ? (
        <>
          {input('fullName', 'Họ và tên', { autoComplete: 'name' })}
          {input('university', 'Trường')}
          {input('major', 'Ngành học')}
          <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-2">
            {input('studentId', 'Mã số sinh viên')}
            {input('year', 'Năm học', { type: 'number', min: 1, max: 6 })}
          </div>
        </>
      ) : (
        <>
          {input('businessName', 'Tên cơ sở')}
          {input('managerName', 'Người quản lý', { autoComplete: 'name' })}
          {input('category', 'Ngành hàng', { placeholder: 'F&B - Quán cà phê' })}
          {input('address', 'Địa chỉ', { autoComplete: 'street-address' })}
          {input('distanceKm', 'Cách trường (km)', { type: 'number', min: 0, step: 0.05 })}
        </>
      )}
      {input('phone', 'Số điện thoại', { type: 'tel', autoComplete: 'tel' })}
      {input('email', 'Email', { type: 'email', autoComplete: 'username' }, role === 'student' ? 'Email .edu.vn để được đánh giá cơ sở.' : undefined)}
      {input('password', 'Mật khẩu', { type: 'password', autoComplete: 'new-password' }, 'Tối thiểu 8 ký tự, có cả chữ và số.')}

      {error && (
        <p role="alert" className="text-[13px] font-medium text-red-700">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primary w-full" disabled={busy}>
        Tạo tài khoản
      </button>
    </form>
  );
}
