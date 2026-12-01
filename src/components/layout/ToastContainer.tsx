import clsx from 'clsx';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';

const ICONS = {
  success: <CheckCircle2 size={18} className="text-emerald-600" />,
  info: <Info size={18} className="text-brand" />,
  error: <AlertCircle size={18} className="text-red-600" />,
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  return createPortal(
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed bottom-4 left-4 z-[70] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={clsx('card pointer-events-auto flex items-start gap-2 px-3 py-2.5 shadow-sm')}
        >
          {ICONS[toast.tone]}
          <p className="flex-1 text-sm">{toast.message}</p>
          <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Đóng thông báo" className="rounded">
            <X size={16} className="text-muted" />
          </button>
        </div>
      ))}
    </div>,
    document.body,
  );
}
