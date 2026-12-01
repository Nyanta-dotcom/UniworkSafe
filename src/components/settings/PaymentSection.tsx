import { useApp, useSession } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatDate, formatVND } from '../../lib/format';
import { TOPUP_OPTIONS, isActive } from '../../lib/promotion';
import { SettingRow, SettingsCard } from './controls';

export default function PaymentSection() {
  const { run, notify } = useApp();
  const session = useSession();
  const { walletBalance, transactions, promotions, role } = session;
  const running = promotions.filter((p) => isActive(p));

  const topUp = async (amount: number) => {
    const result = await run('topUpWallet', { amount });
    notify(result.ok ? `Đã nạp ${formatVND(amount)} vào ví demo.` : ERROR_MESSAGES[result.error], result.ok ? 'success' : 'error');
  };

  const titleOf = (promotionTarget: (typeof promotions)[number]['target']) => {
    const jobId =
      promotionTarget.type === 'job'
        ? promotionTarget.jobId
        : session.applications.find((a) => a.id === promotionTarget.applicationId)?.jobId;
    return session.jobs.find((j) => j.id === jobId)?.title ?? 'Mục đã xóa';
  };

  return (
    <>
      <SettingsCard title="Ví demo" description="Tiền giả lập để trình diễn. Không kết nối ngân hàng, không trừ tiền thật.">
        <SettingRow label="Số dư hiện tại">
          <span className="text-xl font-bold text-link">{formatVND(walletBalance)}</span>
        </SettingRow>
        <SettingRow label="Nạp thêm (giả lập)">
          <div className="flex flex-wrap gap-2">
            {TOPUP_OPTIONS.map((amount) => (
              <button key={amount} type="button" className="btn-outline" onClick={() => void topUp(amount)}>
                +{formatVND(amount)}
              </button>
            ))}
          </div>
        </SettingRow>
      </SettingsCard>

      <SettingsCard title={role === 'student' ? 'Bài ứng tuyển ưu tiên' : 'Gói quảng bá đang chạy'}>
        {running.length === 0 ? (
          <p className="px-6 py-3 text-[13px] text-muted">Chưa có gói nào đang chạy.</p>
        ) : (
          running.map((p) => (
            <SettingRow
              key={p.id}
              label={titleOf(p.target)}
              description={
                p.reachGoal
                  ? `Đã tiếp cận ${p.reach}/${p.reachGoal} lượt, đến ngày ${formatDate(p.endsAt)}`
                  : `Hiệu lực đến ngày ${formatDate(p.endsAt)}`
              }
            />
          ))
        )}
      </SettingsCard>

      <SettingsCard title="Lịch sử giao dịch">
        {transactions.length === 0 ? (
          <p className="px-6 py-3 text-[13px] text-muted">Chưa có giao dịch.</p>
        ) : (
          transactions.map((t) => (
            <SettingRow key={t.id} label={t.description} description={formatDate(t.createdAt)}>
              <span className={t.kind === 'topup' ? 'text-sm font-semibold text-emerald-700' : 'text-sm font-semibold'}>
                {t.kind === 'topup' ? '+' : '-'}
                {formatVND(t.amount)}
              </span>
            </SettingRow>
          ))
        )}
      </SettingsCard>
    </>
  );
}
