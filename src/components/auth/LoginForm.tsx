import { useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import Field from '../ui/Field';

export default function LoginForm() {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const result = await login(email, password);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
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
  );
}
