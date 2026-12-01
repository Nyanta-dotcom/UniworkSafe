import { Building2, GraduationCap } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { ROLE_LABEL } from '../../lib/access';
import { ERROR_MESSAGES } from '../../lib/errors';
import { DEMO_PASSWORD, QUICK_ACCOUNTS } from '../../server/seed';
import Field from '../ui/Field';
import RegisterForm from './RegisterForm';

const POINTS = [
  'Sinh viên: kiểm tra tin tuyển dụng, giữ giờ làm trong mức an toàn.',
  'Nhà tuyển dụng: lọc ứng viên bằng tình huống, biết trước lịch thi để xếp ca.',
  'Hai bên: cùng một biên bản thỏa thuận một trang, không đặt cọc.',
];

export default function LoginPage() {
  const { login } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const signIn = async (userEmail: string, userPassword: string) => {
    setBusy(true);
    setError('');
    const result = await login(userEmail, userPassword);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void signIn(email, password);
  };

  return (
    <main className="mx-auto max-w-[960px] px-4 py-8">
      <div className="flex items-center gap-2">
        <span className="flex h-[34px] w-[34px] items-center justify-center rounded bg-brand text-sm font-bold text-white">UW</span>
        <span className="text-lg font-semibold">UniWork Safe</span>
      </div>

      <div className="mt-6 grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <h1 className="text-2xl font-semibold leading-snug">Việc làm thêm quanh trường, có cam kết rõ ràng cho cả hai bên</h1>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
            {POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          {api.isLocalDemo && (
            <div className="card mt-5 py-2">
              <h2 className="px-4 py-1 text-sm font-semibold">Vào nhanh bằng tài khoản mẫu</h2>
              {QUICK_ACCOUNTS.map((account) => {
                const Icon = account.role === 'student' ? GraduationCap : Building2;
                return (
                  <button
                    key={account.email}
                    type="button"
                    disabled={busy}
                    onClick={() => void signIn(account.email, DEMO_PASSWORD)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Icon size={20} className="shrink-0 text-link" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{account.name}</span>
                      <span className="block text-xs text-muted">{account.note}</span>
                    </span>
                    <span className="chip-neutral shrink-0">{ROLE_LABEL[account.role]}</span>
                  </button>
                );
              })}
              <p className="px-4 pt-1 text-xs text-muted">
                Mẹo trình diễn: mở hai thẻ trình duyệt, mỗi thẻ đăng nhập một vai trò.
              </p>
            </div>
          )}
        </section>

        <section className="card p-5">
          <div role="tablist" className="flex border-b border-line">
            {(['login', 'register'] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => setMode(key)}
                className={`flex-1 border-b-2 pb-2 text-sm font-semibold ${
                  mode === key ? 'border-brand text-link' : 'border-transparent text-muted'
                }`}
              >
                {key === 'login' ? 'Đăng nhập' : 'Đăng ký'}
              </button>
            ))}
          </div>

          {mode === 'login' ? (
            <form onSubmit={submit} className="mt-4 space-y-3" noValidate>
              <Field label="Email">
                {(props) => (
                  <input {...props} type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
                )}
              </Field>
              <Field label="Mật khẩu" error={error}>
                {(props) => (
                  <input
                    {...props}
                    type="password"
                    autoComplete="current-password"
                    className="input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                )}
              </Field>
              <button type="submit" className="btn-primary w-full" disabled={busy || !email || !password}>
                Đăng nhập
              </button>
            </form>
          ) : (
            <RegisterForm />
          )}
          {api.isLocalDemo && (
            <p className="mt-4 text-xs text-muted">
              Đây là bản demo đồ án: mọi cơ sở, tin tuyển dụng, đánh giá và số tiền đều là dữ liệu minh họa, không có tuyển dụng thật. Tài
              khoản chỉ lưu trong trình duyệt này; đừng dùng mật khẩu bạn đang dùng ở nơi khác.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
