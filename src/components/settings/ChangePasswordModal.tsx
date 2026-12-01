import { useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import Field from '../ui/Field';
import Modal from '../ui/Modal';

const FORM_ID = 'change-password-form';

export default function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const { changePassword, notify } = useApp();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (next !== confirm) {
      setError('Mật khẩu nhập lại không khớp.');
      return;
    }
    setBusy(true);
    const result = await changePassword(current, next);
    setBusy(false);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      return;
    }
    notify('Đã đổi mật khẩu.');
    onClose();
  };

  return (
    <Modal
      size="sm"
      title="Đổi mật khẩu"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-neutral" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" form={FORM_ID} className="btn-primary" disabled={busy || !current || !next || !confirm}>
            Đổi mật khẩu
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={submit} className="space-y-3" noValidate>
        <Field label="Mật khẩu hiện tại">
          {(props) => (
            <input {...props} type="password" autoComplete="current-password" className="input" value={current} onChange={(e) => setCurrent(e.target.value)} />
          )}
        </Field>
        <Field label="Mật khẩu mới" hint="Tối thiểu 8 ký tự, có cả chữ và số.">
          {(props) => (
            <input {...props} type="password" autoComplete="new-password" className="input" value={next} onChange={(e) => setNext(e.target.value)} />
          )}
        </Field>
        <Field label="Nhập lại mật khẩu mới" error={error}>
          {(props) => (
            <input
              {...props}
              type="password"
              autoComplete="new-password"
              className="input"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                setError('');
              }}
            />
          )}
        </Field>
      </form>
    </Modal>
  );
}
