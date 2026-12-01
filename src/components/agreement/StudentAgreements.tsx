import clsx from 'clsx';
import { CheckCircle2, FileSignature, Printer } from 'lucide-react';
import { useState } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatDate } from '../../lib/format';
import AgreementDocument from './AgreementDocument';

export default function StudentAgreements() {
  const { run, notify, navigate } = useApp();
  const { agreements } = useStudent();
  const [selectedId, setSelectedId] = useState('');
  const [read, setRead] = useState(false);
  const selected = agreements.find((a) => a.id === selectedId) ?? agreements[0];

  if (!selected) {
    return (
      <div className="card mx-auto flex max-w-[560px] flex-col items-center gap-2 px-6 py-12 text-center">
        <FileSignature size={30} className="text-muted" />
        <h1 className="text-base font-semibold">Chưa có biên bản nào</h1>
        <p className="text-[13px] text-muted">Khi một cơ sở mời bạn ký, biên bản sẽ xuất hiện tại đây để bạn đọc và đồng ý.</p>
        <button type="button" className="btn-primary mt-1" onClick={() => navigate('jobs')}>
          Xem việc làm
        </button>
      </div>
    );
  }

  const accept = async () => {
    const result = await run('acceptAgreement', { id: selected.id });
    notify(result.ok ? 'Đã xác nhận đồng ý. Cơ sở sẽ thấy trạng thái này.' : ERROR_MESSAGES[result.error], result.ok ? 'success' : 'error');
  };

  return (
    <div className="print-reset grid items-start gap-4 lg:grid-cols-[312px_minmax(0,1fr)]">
      <aside className="no-print space-y-3">
        <section className="card py-3">
          <h1 className="px-4 text-xl font-semibold">Biên bản của tôi</h1>
          <ul className="mt-2">
            {agreements.map((agreement) => (
              <li key={agreement.id}>
                <button
                  type="button"
                  aria-pressed={agreement.id === selected.id}
                  className={clsx('w-full px-4 py-2 text-left', agreement.id === selected.id ? 'bg-brand-soft' : 'hover:bg-slate-100')}
                  onClick={() => {
                    setSelectedId(agreement.id);
                    setRead(false);
                  }}
                >
                  <span className="block text-sm font-semibold">{agreement.employerName}</span>
                  <span className="block text-xs text-muted">{agreement.position}</span>
                  <span className={clsx('mt-1', agreement.acceptedAt ? 'chip-safe' : 'chip-warn')}>
                    {agreement.acceptedAt ? 'Đã đồng ý' : 'Chờ bạn đồng ý'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4">
          {selected.acceptedAt ? (
            <p className="flex items-start gap-2 text-sm text-emerald-700">
              <CheckCircle2 size={18} className="shrink-0" />
              Bạn đã đồng ý ngày {formatDate(selected.acceptedAt)}. In hai bản và ký trước ca đầu tiên.
            </p>
          ) : (
            <>
              <p className="text-sm font-semibold">Kiểm tra trước khi đồng ý</p>
              <ul className="mt-1 list-disc pl-5 text-[13px] leading-6 text-slate-700">
                <li>Lương, ca làm, số giờ mỗi tuần đúng như đã trao đổi.</li>
                <li>Thông tin họ tên, MSSV, số điện thoại của bạn chính xác.</li>
                <li>Không có khoản đặt cọc, phí hay phạt tiền nào.</li>
              </ul>
              <label className="mt-2 flex items-start gap-2 text-[13px]">
                <input type="checkbox" className="mt-0.5" checked={read} onChange={(e) => setRead(e.target.checked)} />
                Tôi đã đọc toàn bộ biên bản.
              </label>
              <button type="button" className="btn-primary mt-3 w-full" disabled={!read} onClick={() => void accept()}>
                Đồng ý biên bản
              </button>
              <p className="mt-2 text-xs text-muted">Thao tác này ghi nhận trên ứng dụng, không thay cho chữ ký trên giấy.</p>
            </>
          )}
          <button type="button" className="btn-neutral mt-3 w-full" onClick={() => navigate('messages', { type: 'conversation', applicationId: selected.applicationId })}>
            Nhắn cơ sở
          </button>
          <button type="button" className="btn-outline mt-2 w-full" onClick={() => window.print()}>
            <Printer size={15} /> In / Xuất PDF
          </button>
        </section>
      </aside>

      <div className="print-reset min-w-0">
        <AgreementDocument data={selected} createdAt={selected.createdAt} />
      </div>
    </div>
  );
}
