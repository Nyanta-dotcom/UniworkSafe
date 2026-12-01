import clsx from 'clsx';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { SCAN_THRESHOLDS, analyzeText, type ScanLevel } from '../../data/scamDetector';
import BlacklistFeed from './BlacklistFeed';
import Checklist5Point from './Checklist5Point';

const SAMPLES = [
  {
    label: 'Thử với tin rủi ro',
    text: 'Tuyển CTV tin nhắn, việc nhẹ lương cao 500k/ngày, đặt cọc 200k đồng phục, ib riêng',
  },
  {
    label: 'Thử với tin hợp lệ',
    text: 'Tuyển nhân viên phục vụ ca tối 18:00 - 22:00, lương 25.000đ/giờ, không cọc. Địa chỉ: 21 Lê Lợi, phường Hải Châu.',
  },
];

const LEVELS: Record<ScanLevel, { label: string; advice: string; box: string; bar: string; icon: typeof CheckCircle2 }> = {
  safe: {
    label: 'An toàn',
    advice: 'Chưa thấy dấu hiệu rủi ro rõ ràng. Vẫn nên đến xem cơ sở và hoàn thành 5 điểm tự kiểm tra.',
    box: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    bar: 'bg-emerald-600',
    icon: CheckCircle2,
  },
  warning: {
    label: 'Cảnh báo',
    advice: 'Có dấu hiệu cần làm rõ. Đừng chuyển tiền hay gửi giấy tờ trước khi xác minh trực tiếp.',
    box: 'border-amber-200 bg-amber-50 text-amber-800',
    bar: 'bg-amber-500',
    icon: AlertTriangle,
  },
  danger: {
    label: 'Nguy hiểm',
    advice: 'Nhiều dấu hiệu lừa đảo. Không liên hệ tiếp, không chuyển tiền và hãy báo cáo vào danh sách đen.',
    box: 'border-red-200 bg-red-50 text-red-700',
    bar: 'bg-red-600',
    icon: ShieldAlert,
  },
};

export default function ScamScanner() {
  const { intent, clearIntent } = useApp();
  const { blacklist, settings } = useStudent();
  const sensitivity = settings.scamSensitivity;
  const [warnAt, dangerAt] = SCAN_THRESHOLDS[sensitivity];
  const [input, setInput] = useState('');
  const [analyzed, setAnalyzed] = useState('');

  useEffect(() => {
    if (intent?.type !== 'scan') return;
    setInput(intent.text);
    setAnalyzed(intent.text);
    clearIntent();
  }, [intent, clearIntent]);

  const result = useMemo(
    () => (analyzed.trim() ? analyzeText(analyzed, blacklist, sensitivity) : null),
    [analyzed, blacklist, sensitivity],
  );
  const level = result ? LEVELS[result.level] : null;
  const stale = result !== null && input !== analyzed;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-3">
        <section className="card p-4">
          <h1 className="text-xl font-semibold">Thẩm định tin tuyển dụng</h1>
          <p className="mt-1 text-[13px] text-muted">
            Phân tích ngay trên trình duyệt của bạn theo bộ quy tắc từ khóa. Nội dung không được gửi đi đâu.
            {sensitivity === 'strict' && ' Đang dùng mức nhạy nghiêm ngặt.'}
          </p>
          <textarea
            className="input mt-3 resize-y"
            rows={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Nội dung tin tuyển dụng, số điện thoại hoặc đường dẫn"
            placeholder="Dán nội dung tin tuyển dụng, số điện thoại hoặc đường dẫn vào đây."
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                className="pill"
                onClick={() => {
                  setInput(sample.text);
                  setAnalyzed(sample.text);
                }}
              >
                {sample.label}
              </button>
            ))}
            <button type="button" className="btn-primary ml-auto" disabled={!input.trim()} onClick={() => setAnalyzed(input)}>
              Thẩm định
            </button>
          </div>
        </section>

        {result && level ? (
          <section className="card p-4" aria-live="polite">
            {stale && <p className="mb-2 text-xs text-amber-700">Nội dung đã thay đổi. Bấm "Thẩm định" để cập nhật kết quả.</p>}
            <div className={clsx('flex items-start gap-3 rounded-lg border p-3', level.box)}>
              <level.icon size={24} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold">{level.label}</p>
                <p className="text-[13px]">{level.advice}</p>
              </div>
              <p className="text-3xl font-bold leading-none">{result.score}%</p>
            </div>

            <div className="relative mt-3 h-2 rounded-sm bg-slate-200">
              <div className={clsx('h-full rounded-sm', level.bar)} style={{ width: `${result.score}%` }} />
              <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-surface" style={{ left: `${warnAt}%` }} />
              <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-surface" style={{ left: `${dangerAt}%` }} />
            </div>
            <div className="mt-1 flex justify-between text-xs text-muted">
              <span>An toàn: dưới {warnAt}%</span>
              <span>
                Cảnh báo: {warnAt} - {dangerAt}%
              </span>
              <span>Nguy hiểm: trên {dangerAt}%</span>
            </div>

            <h2 className="mt-4 text-sm font-semibold">Nội dung đã phân tích</h2>
            <p className="mt-1 whitespace-pre-wrap break-words rounded border border-line bg-slate-50 p-3 text-sm leading-6">
              {result.segments.map((segment, i) =>
                segment.flagged ? (
                  <mark key={i} className="rounded-sm bg-red-100 px-0.5 font-medium text-red-800">
                    {segment.text}
                  </mark>
                ) : (
                  <span key={i}>{segment.text}</span>
                ),
              )}
            </p>

            <h2 className="mt-4 text-sm font-semibold">Lý do chấm điểm</h2>
            {result.matches.length === 0 ? (
              <p className="mt-1 text-[13px] text-muted">Không khớp quy tắc rủi ro nào.</p>
            ) : (
              <ul className="mt-1 divide-y divide-line">
                {result.matches.map((match) => (
                  <li key={match.ruleId} className="flex items-start justify-between gap-3 py-2">
                    <div>
                      <p className="text-sm font-medium">{match.label}</p>
                      <p className="text-[13px] text-muted">{match.explanation}</p>
                    </div>
                    <span className="chip-danger shrink-0">+{match.weight} điểm</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <section className="card px-6 py-10 text-center">
            <p className="text-sm font-semibold">Chưa có kết quả</p>
            <p className="mt-1 text-[13px] text-muted">Dán một tin tuyển dụng rồi bấm "Thẩm định", hoặc thử một tin mẫu.</p>
          </section>
        )}
      </div>

      <div className="space-y-3">
        <Checklist5Point />
        <BlacklistFeed />
      </div>
    </div>
  );
}
