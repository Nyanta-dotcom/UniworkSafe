import clsx from 'clsx';
import { AlertTriangle, ArrowLeft, Ban, Flag, MessageSquare, Send, ShieldAlert } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useApp, useSession } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatDate, initials, timeAgo } from '../../lib/format';
import { MESSAGE_MAX, unreadCount } from '../../lib/messages';
import type { Conversation, Snapshot } from '../../types';
import { STATUS_META } from '../jobs/status';
import Avatar from '../ui/Avatar';

/** Thông tin phía bên kia của cuộc trò chuyện, theo góc nhìn người đang đăng nhập. */
function describe(session: Snapshot, conversation: Conversation) {
  const application = session.applications.find((a) => a.id === conversation.applicationId);
  const job = session.jobs.find((j) => j.id === application?.jobId);
  if (session.role === 'student') {
    const employer = session.employers.find((e) => e.id === conversation.employerId);
    return { name: employer?.name ?? 'Cơ sở', badge: employer?.logoText ?? '?', square: true, application, job };
  }
  const student = session.students.find((s) => s.id === conversation.studentId);
  const name = student?.fullName ?? 'Sinh viên';
  return { name, badge: initials(name), square: false, application, job };
}

export default function MessagesPage() {
  const { intent, clearIntent, run, notify, navigate } = useApp();
  const session = useSession();
  const { role, conversations, messages } = session;
  const [selectedId, setSelectedId] = useState('');
  const [draft, setDraft] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  const opening = useRef('');

  const ordered = [...conversations].sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  const selected = ordered.find((c) => c.id === selectedId);
  const thread = messages.filter((m) => m.conversationId === selected?.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const unread = selected ? unreadCount(selected, messages, role) : 0;

  // Mở từ nút "Nhắn tin" ở nơi khác trong app.
  useEffect(() => {
    if (intent?.type !== 'conversation' || opening.current === intent.applicationId) return;
    opening.current = intent.applicationId;
    void run('openConversation', { applicationId: intent.applicationId }).then((result) => {
      opening.current = '';
      if (result.ok) setSelectedId(result.data.id);
      else notify(ERROR_MESSAGES[result.error], 'error');
      clearIntent();
    });
  }, [intent, run, notify, clearIntent]);

  useEffect(() => {
    if (selected && unread > 0) void run('markConversationRead', { conversationId: selected.id });
  }, [selected, unread, run]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' });
  }, [selected?.id, thread.length]);

  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!selected || !draft.trim()) return;
    const result = await run('sendMessage', { conversationId: selected.id, body: draft });
    if (result.ok) setDraft('');
    else notify(ERROR_MESSAGES[result.error], 'error');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Bỏ qua Enter khi bộ gõ tiếng Việt đang ghép chữ.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  };

  const act = async (name: 'block' | 'unblock' | 'report') => {
    if (!selected) return;
    const result =
      name === 'report'
        ? await run('reportConversation', { conversationId: selected.id })
        : await run('setConversationBlocked', { conversationId: selected.id, blocked: name === 'block' });
    const done = { block: 'Đã chặn cuộc trò chuyện.', unblock: 'Đã bỏ chặn.', report: 'Đã báo cáo và chặn cơ sở này.' };
    notify(result.ok ? done[name] : ERROR_MESSAGES[result.error], result.ok ? 'info' : 'error');
  };

  const info = selected ? describe(session, selected) : null;

  return (
    <div className="card grid h-[calc(100vh-170px)] h-[calc(100dvh-200px)] min-h-[420px] lg:h-[calc(100dvh-150px)] overflow-hidden md:grid-cols-[320px_minmax(0,1fr)]">
      <aside className={clsx('min-h-0 flex-col border-line md:flex md:border-r', selected ? 'hidden' : 'flex')}>
        <h1 className="border-b border-line px-4 py-3 text-base font-semibold">Nhắn tin</h1>
        {ordered.length === 0 ? (
          <div className="px-4 py-6 text-[13px] text-muted">
            <p>
              Chưa có cuộc trò chuyện nào. Chỉ nhắn được sau khi đã có bài ứng tuyển, để hạn chế tin rác và lừa đảo.
            </p>
            <button type="button" className="btn-outline mt-3" onClick={() => navigate(role === 'student' ? 'jobs' : 'applicants')}>
              {role === 'student' ? 'Xem việc làm' : 'Xem ứng viên'}
            </button>
          </div>
        ) : (
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {ordered.map((conversation) => {
              const row = describe(session, conversation);
              const last = messages.filter((m) => m.conversationId === conversation.id).slice(-1)[0];
              const count = unreadCount(conversation, messages, role);
              return (
                <li key={conversation.id}>
                  <button
                    type="button"
                    aria-current={conversation.id === selected?.id}
                    onClick={() => setSelectedId(conversation.id)}
                    className={clsx(
                      'flex w-full gap-3 border-b border-line px-4 py-3 text-left',
                      conversation.id === selected?.id ? 'bg-brand-soft' : 'hover:bg-slate-50',
                    )}
                  >
                    <Avatar text={row.badge} size={44} square={row.square} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{row.name}</span>
                        <span className="shrink-0 text-[11px] text-muted">{formatDate(conversation.lastMessageAt).slice(0, 5)}</span>
                      </span>
                      <span className="block truncate text-xs text-muted">{row.job?.title}</span>
                      <span className={clsx('block truncate text-[13px]', count > 0 ? 'font-semibold' : 'text-muted')}>
                        {last ? `${last.senderRole === role ? 'Bạn: ' : ''}${last.body}` : 'Chưa có tin nhắn'}
                      </span>
                    </span>
                    {count > 0 && (
                      <span className="h-5 min-w-5 shrink-0 self-center rounded-full bg-brand px-1.5 text-center text-xs font-semibold leading-5 text-white">
                        {count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      <section className={clsx('min-h-0 flex-col md:flex', selected ? 'flex' : 'hidden')}>
        {!selected || !info ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-muted">
            <MessageSquare size={32} />
            <p className="text-sm">Chọn một cuộc trò chuyện ở bên trái.</p>
          </div>
        ) : (
          <>
            <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2">
              <button type="button" className="btn-ghost md:hidden" aria-label="Về danh sách" onClick={() => setSelectedId('')}>
                <ArrowLeft size={16} />
              </button>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-semibold">{info.name}</h2>
                <p className="truncate text-xs text-muted">{info.job?.title}</p>
              </div>
              {info.application && <span className={STATUS_META[info.application.status].chip}>{STATUS_META[info.application.status].label}</span>}
              {selected.blockedBy === role ? (
                <button type="button" className="btn-ghost" onClick={() => void act('unblock')}>
                  <Ban size={15} /> Bỏ chặn
                </button>
              ) : (
                !selected.blockedBy && (
                  <button type="button" className="btn-ghost" onClick={() => void act('block')}>
                    <Ban size={15} /> Chặn
                  </button>
                )
              )}
              {role === 'student' && !selected.reportedBy && (
                <button type="button" className="btn-ghost" onClick={() => void act('report')}>
                  <Flag size={15} /> Báo cáo
                </button>
              )}
            </header>

            <p className="border-b border-line bg-slate-50 px-4 py-1.5 text-xs text-muted">
              Không chuyển tiền, không gửi ảnh CCCD hay mã OTP qua tin nhắn. Mọi thỏa thuận hãy ghi vào biên bản.
            </p>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3" aria-live="polite">
              {thread.length === 0 && <p className="text-center text-[13px] text-muted">Hãy gửi lời chào đầu tiên.</p>}
              {thread.map((message) => {
                const mine = message.senderRole === role;
                const Icon = message.risk === 'danger' ? ShieldAlert : AlertTriangle;
                return (
                  <div key={message.id} className={clsx('flex flex-col', mine ? 'items-end' : 'items-start')}>
                    <p
                      className={clsx(
                        'max-w-[80%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm leading-5',
                        mine ? 'bg-brand text-white' : 'bg-slate-100 text-slate-900',
                      )}
                    >
                      {message.body}
                    </p>
                    <span className="mt-0.5 text-[11px] text-muted">{timeAgo(message.createdAt)}</span>
                    {message.risk !== 'safe' && (
                      <p className={clsx('mt-1 flex max-w-[80%] items-start gap-1.5', message.risk === 'danger' ? 'chip-danger' : 'chip-warn')}>
                        <Icon size={14} className="mt-0.5 shrink-0" />
                        <span>
                          Có dấu hiệu: {message.riskLabels.join(', ').toLowerCase()}.
                          {!mine && ' Đừng chuyển tiền hay đưa giấy tờ trước khi xác minh trực tiếp.'}
                        </span>
                      </p>
                    )}
                  </div>
                );
              })}
              <div ref={bottom} />
            </div>

            {selected.blockedBy ? (
              <p className="border-t border-line px-4 py-3 text-[13px] text-muted">
                {selected.blockedBy === role ? 'Bạn đã chặn cuộc trò chuyện này.' : 'Phía bên kia đã ngừng nhận tin nhắn.'}
              </p>
            ) : (
              <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
                <textarea
                  rows={2}
                  maxLength={MESSAGE_MAX}
                  className="input resize-none"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                  aria-label="Soạn tin nhắn"
                  placeholder="Viết tin nhắn... (Enter để gửi, Shift+Enter xuống dòng)"
                />
                <button type="submit" className="btn-primary" disabled={!draft.trim()}>
                  <Send size={15} /> Gửi
                </button>
              </form>
            )}
          </>
        )}
      </section>
    </div>
  );
}
