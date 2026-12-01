import { Check } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { ROLE_LABEL } from '../../lib/access';
import { ERROR_MESSAGES } from '../../lib/errors';
import { initials, logoInitials } from '../../lib/format';
import { DEMO_PASSWORD, QUICK_ACCOUNTS } from '../../server/seed';
import type { Role } from '../../types';
import Avatar from '../ui/Avatar';
import Logo from '../ui/Logo';
import MediaImage from '../ui/MediaImage';
import Modal from '../ui/Modal';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

const COMMITMENTS = [
  'Không đặt cọc, không thu phí',
  'Không giữ giấy tờ gốc',
  'Đổi ca khi có lịch thi',
  'Không phạt tiền, không trừ lương',
];

const ROLES: Role[] = ['student', 'recruiter'];

export default function LoginPage() {
  const { login } = useApp();
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const quickLogin = async (email: string) => {
    setBusy(true);
    setError('');
    const result = await login(email, DEMO_PASSWORD);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="mx-auto flex h-16 w-full max-w-[1128px] items-center justify-between px-4">
        <span className="flex items-center gap-2">
          <Logo />
          <span className="text-lg font-semibold">UniWork Safe</span>
        </span>
        <button type="button" className="btn-outline" onClick={() => setRegistering(true)}>
          Tạo tài khoản
        </button>
      </header>

      <main className="mx-auto grid w-full max-w-[1128px] flex-1 items-center gap-8 px-4 py-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-14">
        <div className="mx-auto w-full max-w-[400px]">
          <h1 className="text-3xl font-semibold leading-tight">Việc làm thêm quanh trường, cam kết rõ ràng</h1>
          <p className="mb-5 mt-2 text-sm leading-6 text-muted">Dành cho sinh viên và các cơ sở đang cần người làm bán thời gian.</p>

          <LoginForm />

          {api.isLocalDemo && (
            <section aria-label="Tài khoản mẫu" className="mt-5">
              <p className="flex items-center gap-3 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                hoặc vào thử ngay bằng tài khoản mẫu
              </p>
              {error && (
                <p role="alert" className="mt-2 text-[13px] font-medium text-red-700">
                  {error}
                </p>
              )}
              {ROLES.map((role) => (
                <div key={role} className="mt-3">
                  <h2 className="mb-1.5 text-xs font-semibold text-muted">{ROLE_LABEL[role]}</h2>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {QUICK_ACCOUNTS.filter((a) => a.role === role).map((account) => (
                      <li key={account.email}>
                        <button
                          type="button"
                          disabled={busy}
                          title={account.note}
                          onClick={() => void quickLogin(account.email)}
                          className="flex h-full w-full items-center gap-2 rounded-lg border border-line p-2 text-left hover:border-brand hover:bg-brand-soft disabled:opacity-50"
                        >
                          {'photo' in account ? (
                            <MediaImage src={`seed:${account.photo}`} alt="" className="h-9 w-9 shrink-0 rounded" />
                          ) : (
                            <Avatar
                              text={role === 'student' ? initials(account.name) : logoInitials(account.name)}
                              size={36}
                              square={role === 'recruiter'}
                            />
                          )}
                          <span className="min-w-0 text-[13px] font-semibold leading-tight">{account.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}
        </div>

        <figure className="card overflow-hidden">
          {/* Tranh nhận diện của nhóm, cắt từ poster dự thi. */}
          <img
            src={`${import.meta.env.BASE_URL}images/team-poster.jpg`}
            width={1400}
            height={503}
            alt="UniWork Safe, nền tảng kết nối việc làm bán thời gian và quản trị rủi ro học đường cho tân sinh viên. Tranh ba bạn sinh viên tươi cười trước giảng đường."
            className="h-auto w-full"
          />
          <figcaption className="border-t border-line px-5 py-4">
            <p className="text-sm font-semibold">Mỗi công việc đi kèm thỏa thuận một trang</p>
            <ul className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
              {COMMITMENTS.map((item) => (
                <li key={item} className="flex items-start gap-1.5 text-[13px]">
                  <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </figcaption>
        </figure>
      </main>

      <footer className="px-4 py-4 text-center text-xs leading-5 text-muted">
        Bản demo đồ án: mọi cơ sở, tin tuyển dụng, đánh giá và số tiền là dữ liệu minh họa, không có tuyển dụng thật.
        {api.isLocalDemo && ' Tài khoản chỉ lưu trong trình duyệt này; đừng dùng mật khẩu bạn đang dùng ở nơi khác.'}
      </footer>

      {registering && (
        <Modal title="Đăng ký tài khoản" onClose={() => setRegistering(false)}>
          <RegisterForm />
        </Modal>
      )}
    </div>
  );
}
