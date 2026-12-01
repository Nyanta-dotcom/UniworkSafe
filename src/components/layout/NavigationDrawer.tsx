import clsx from 'clsx';
import { BookOpen, CircleHelp, RotateCcw, Settings, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api } from '../../api/client';
import { useApp, useSession } from '../../context/AppContext';
import { GUIDES, type Guide } from '../../data/guides';
import Logo from '../ui/Logo';
import Modal from '../ui/Modal';
import { tabsFor } from './tabs';

interface Props {
  onClose: () => void;
  onOpenGuide: (guide: Guide) => void;
}

export default function NavigationDrawer({ onClose, onOpenGuide }: Props) {
  const { activeTab, navigate, resetDemo, startTour } = useApp();
  const { role } = useSession();
  const [confirming, setConfirming] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButton.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !confirming && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirming, onClose]);

  const rowClass = 'flex w-full items-center gap-3 rounded px-2 py-2 text-left text-sm hover:bg-slate-100';

  return (
    <div className="no-print fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu điều hướng"
        className="drawer-panel absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col border-r border-line bg-surface"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <span className="flex items-center gap-2 text-base font-semibold">
            <Logo size={28} />
            UniWork Safe
          </span>
          <button ref={closeButton} type="button" className="btn-ghost" onClick={onClose} aria-label="Đóng menu">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-3">
          {role === 'student' && <h2 className="px-2 pb-1 text-sm font-semibold">Chuyên mục kỹ năng</h2>}
          {(role === 'student' ? GUIDES : []).map((guide) => (
            <button
              key={guide.id}
              type="button"
              className={clsx(rowClass, 'items-start')}
              onClick={() => {
                onClose();
                onOpenGuide(guide);
              }}
            >
              <BookOpen size={17} className="mt-0.5 shrink-0 text-muted" />
              <span>
                <span className="block font-medium">{guide.title}</span>
                <span className="block text-xs text-muted">{guide.summary}</span>
              </span>
            </button>
          ))}

          <h2 className="mt-3 border-t border-line px-2 pb-1 pt-3 text-sm font-semibold">Điều hướng nhanh</h2>
          {tabsFor(role).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={clsx(rowClass, activeTab === key && 'bg-brand-soft font-semibold text-link')}
              onClick={() => {
                navigate(key);
                onClose();
              }}
            >
              <Icon size={17} className="shrink-0" />
              {label}
            </button>
          ))}
        </div>

        <div className="border-t border-line px-2 py-2">
          <button
            type="button"
            className={clsx(rowClass, activeTab === 'settings' && 'bg-brand-soft font-semibold text-link')}
            onClick={() => {
              navigate('settings');
              onClose();
            }}
          >
            <Settings size={17} className="text-muted" />
            Cài đặt
          </button>
          <button
            type="button"
            className={rowClass}
            onClick={() => {
              onClose();
              startTour();
            }}
          >
            <CircleHelp size={17} className="text-muted" />
            Xem hướng dẫn sử dụng
          </button>
          {api.isLocalDemo && (
            <button type="button" className={rowClass} onClick={() => setConfirming(true)}>
              <RotateCcw size={17} className="text-muted" />
              Khôi phục dữ liệu mẫu
            </button>
          )}
        </div>
      </aside>

      {confirming && (
        <Modal
          size="sm"
          title="Khôi phục dữ liệu mẫu?"
          onClose={() => setConfirming(false)}
          footer={
            <>
              <button type="button" className="btn-neutral" onClick={() => setConfirming(false)}>
                Giữ dữ liệu hiện tại
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  void resetDemo();
                  onClose();
                }}
              >
                Khôi phục
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-700">
            Mọi dữ liệu của tất cả tài khoản trong trình duyệt này, kể cả tài khoản mới đăng ký, sẽ bị xóa và thay bằng dữ liệu
            mẫu ban đầu.
          </p>
        </Modal>
      )}
    </div>
  );
}
