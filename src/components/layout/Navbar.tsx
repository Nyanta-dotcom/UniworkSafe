import clsx from 'clsx';
import { ChevronDown, LogOut, Menu, Search, Settings, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp, useSession } from '../../context/AppContext';
import { ROLE_LABEL, homeTab } from '../../lib/access';
import { initials } from '../../lib/format';
import { totalUnread } from '../../lib/messages';
import Avatar from '../ui/Avatar';
import { tabsFor } from './tabs';

export default function Navbar({ onOpenDrawer }: { onOpenDrawer: () => void }) {
  const { activeTab, navigate, searchQuery, setSearchQuery, logout, notify } = useApp();
  const session = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const tabs = tabsFor(session.role);
  const unread = totalUnread(session.conversations, session.messages, session.role);
  const isStudent = session.role === 'student';
  const displayName = session.role === 'student' ? session.me.fullName : session.me.managerName;

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

  const onSearch = (value: string) => {
    setSearchQuery(value);
    const target = isStudent ? 'jobs' : 'myjobs';
    if (value && activeTab !== target) navigate(target);
  };

  const renderTabs = (compact: boolean) =>
    tabs.map(({ key, label, icon: Icon }) => {
      const active = activeTab === key;
      return (
        <button
          key={key}
          type="button"
          data-tour={`tab-${key}`}
          aria-current={active ? 'page' : undefined}
          onClick={() => navigate(key)}
          className={clsx(
            'flex shrink-0 flex-col items-center justify-center gap-0.5 whitespace-nowrap border-b-2 px-1.5 text-[11px]',
            compact ? 'h-12' : 'h-14 min-w-[68px]',
            active ? 'border-slate-900 font-medium text-slate-900' : 'border-transparent text-muted hover:text-slate-900',
          )}
        >
          <span className="relative">
            <Icon size={20} strokeWidth={active ? 2.2 : 1.6} />
            {key === 'messages' && unread > 0 && (
              <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-4 text-white">
                {unread}
                <span className="sr-only"> tin nhắn chưa đọc</span>
              </span>
            )}
          </span>
          {label}
        </button>
      );
    });

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-[1128px] items-center gap-2 px-4">
        <button type="button" data-tour="menu" className="btn-ghost shrink-0" onClick={onOpenDrawer} aria-label="Mở menu">
          <Menu size={20} />
        </button>
        <button
          type="button"
          onClick={() => navigate(homeTab(session.role))}
          aria-label="UniWork Safe - Trang chủ"
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded bg-brand text-sm font-bold text-white"
        >
          UW
        </button>
        <div className="relative min-w-0 flex-1 lg:w-32 lg:flex-none xl:w-44">
          <Search size={16} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={isStudent ? 'Tìm việc, cơ sở...' : 'Tìm trong tin của bạn...'}
            aria-label={isStudent ? 'Tìm kiếm việc làm' : 'Tìm trong tin đã đăng'}
            className="h-[34px] w-full rounded bg-field pl-8 pr-2 text-sm placeholder:text-muted"
          />
        </div>

        <nav aria-label="Chức năng chính" className="mx-auto hidden lg:flex">
          {renderTabs(false)}
        </nav>

        {!isStudent && <span className="chip-neutral hidden shrink-0 xl:inline-flex">Dành cho doanh nghiệp</span>}

        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            data-tour="account"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-haspopup="true"
            className="flex flex-col items-center text-[11px] text-muted hover:text-slate-900"
            aria-label={`Tài khoản ${displayName}`}
          >
            <Avatar text={initials(displayName)} size={26} />
            <span className="flex items-center">
              Tôi <ChevronDown size={12} />
            </span>
          </button>
          {menuOpen && (
            <div className="card absolute right-0 top-full z-40 mt-2 w-64 py-1 shadow-sm">
              <div className="border-b border-line px-3 py-2">
                <p className="text-sm font-semibold">{displayName}</p>
                <p className="break-all text-xs text-muted">{session.email}</p>
                <p className="mt-1">
                  <span className="chip-neutral">{ROLE_LABEL[session.role]}</span>
                </p>
              </div>
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-100"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('profile');
                }}
              >
                <UserRound size={16} /> Xem hồ sơ
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-100"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('settings');
                }}
              >
                <Settings size={16} /> Cài đặt
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-100"
                onClick={async () => {
                  await logout();
                  notify('Đã đăng xuất.', 'info');
                }}
              >
                <LogOut size={16} /> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
      <nav aria-label="Chức năng chính" className="flex overflow-x-auto border-t border-line px-2 lg:hidden">
        {renderTabs(true)}
      </nav>
    </header>
  );
}
