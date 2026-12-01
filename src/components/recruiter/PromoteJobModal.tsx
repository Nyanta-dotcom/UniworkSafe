import clsx from 'clsx';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { CATEGORY_LABELS } from '../../lib/categories';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatVND } from '../../lib/format';
import { PACKAGES } from '../../lib/promotion';
import type { Job, PackageId } from '../../types';
import Modal from '../ui/Modal';

export default function PromoteJobModal({ job, onClose }: { job: Job; onClose: () => void }) {
  const { run, notify, navigate } = useApp();
  const { walletBalance } = useRecruiter();
  const [selected, setSelected] = useState<PackageId>('standard');
  const pack = PACKAGES.find((p) => p.id === selected) ?? PACKAGES[0];
  const after = walletBalance - pack.price;

  const pay = async () => {
    const result = await run('buyJobPromotion', { jobId: job.id, packageId: selected });
    if (!result.ok) {
      notify(ERROR_MESSAGES[result.error], 'error');
      return;
    }
    notify(`Đã bật gói ${pack.name}.`);
    onClose();
  };

  return (
    <Modal
      size="lg"
      title="Quảng bá tin tuyển dụng"
      onClose={onClose}
      footer={
        <>
          <p className="mr-auto self-center text-xs text-muted">Ví demo, không trừ tiền thật.</p>
          {after < 0 && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                onClose();
                navigate('settings');
              }}
            >
              Nạp ví demo
            </button>
          )}
          <button type="button" className="btn-neutral" onClick={onClose}>
            Hủy
          </button>
          <button type="button" className="btn-primary" disabled={after < 0} onClick={() => void pay()}>
            Thanh toán {formatVND(pack.price)} (giả lập)
          </button>
        </>
      }
    >
      <p className="text-sm font-semibold">{job.title}</p>
      <p className="text-[13px] text-muted">
        Đối tượng: sinh viên quan tâm tệp "{CATEGORY_LABELS[job.category]}" (và sinh viên chưa chọn tệp). Sinh viên ngoài tệp không
        thấy vị trí tài trợ.
      </p>

      <div role="radiogroup" aria-label="Chọn gói" className="mt-3 grid gap-3 sm:grid-cols-3">
        {PACKAGES.map((item) => (
          <label
            key={item.id}
            className={clsx(
              'cursor-pointer rounded-lg border p-3',
              selected === item.id ? 'border-brand bg-brand-soft ring-1 ring-brand' : 'border-line hover:border-slate-400',
            )}
          >
            <input type="radio" name="package" className="sr-only" checked={selected === item.id} onChange={() => setSelected(item.id)} />
            <span className="block text-sm font-semibold">{item.name}</span>
            <span className="block text-xl font-bold text-link">{formatVND(item.price)}</span>
            <span className="block text-xs text-muted">
              {item.days} ngày, tối đa {item.reachGoal.toLocaleString('vi-VN')} lượt tiếp cận
            </span>
            <ul className="mt-2 space-y-1">
              {item.features.map((feature) => (
                <li key={feature} className="flex items-start gap-1 text-xs">
                  <Check size={13} className="mt-0.5 shrink-0 text-emerald-600" />
                  {feature}
                </li>
              ))}
            </ul>
          </label>
        ))}
      </div>

      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px]">
        <div className="flex gap-1">
          <dt className="text-muted">Số dư ví:</dt>
          <dd className="font-semibold">{formatVND(walletBalance)}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="text-muted">Sau thanh toán:</dt>
          <dd className={clsx('font-semibold', after < 0 && 'text-red-700')}>{formatVND(after)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-muted">Một lượt tiếp cận là một sinh viên đúng tệp nhìn thấy tin trong một ngày.</p>
    </Modal>
  );
}
