import clsx from 'clsx';
import { useApp, useStudent } from '../../context/AppContext';
import {
  WEEKS_PER_MONTH,
  gpaRisk,
  monthlyIncome,
  netAfterFailure,
  recommendedHours,
  retakeCost,
  type RiskLevel,
} from '../../lib/calc';
import { formatVND } from '../../lib/format';
import type { CalculatorInput } from '../../types';
import Field from '../ui/Field';

const RISK: Record<RiskLevel, { label: string; detail: string; box: string; chip: string }> = {
  safe: {
    label: 'An toàn (dưới 15 giờ/tuần)',
    detail: 'Vẫn còn đủ thời gian tự học nếu giữ lịch đều.',
    box: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    chip: 'chip-safe',
  },
  warning: {
    label: 'Cảnh báo (15 - 20 giờ/tuần)',
    detail: 'Cần xếp lịch chặt để không dồn bài trong tuần cao điểm.',
    box: 'border-amber-200 bg-amber-50 text-amber-900',
    chip: 'chip-warn',
  },
  danger: {
    label: 'Nguy cơ trượt môn (trên 20 giờ/tuần)',
    detail: 'Thời gian tự học bị thiếu. Hãy giảm ca trước mùa thi.',
    box: 'border-red-200 bg-red-50 text-red-800',
    chip: 'chip-danger',
  },
};

export default function OpportunityCalculator() {
  const { run } = useApp();
  const { data } = useStudent();
  const setCalculator = (patch: Partial<CalculatorInput>) => void run('setCalculator', patch);
  const { credits, wage, hoursPerWeek, tuitionPerCredit } = data.calculator;

  const income = monthlyIncome(wage, hoursPerWeek);
  const risk = RISK[gpaRisk(hoursPerWeek)];
  const cost = retakeCost(tuitionPerCredit);
  const net = netAfterFailure(income, cost);
  const suggested = recommendedHours(credits);
  const largest = Math.max(income, cost, 1);

  const slider = (label: string, value: number, unit: string, min: number, max: number, onChange: (v: number) => void) => (
    <Field label={label}>
      {(props) => (
        <>
          <p className="text-base font-semibold">
            {value} {unit}
          </p>
          <input {...props} type="range" min={min} max={max} value={value} className="w-full accent-brand" onChange={(e) => onChange(Number(e.target.value))} />
          <div className="flex justify-between text-xs text-muted">
            <span>{min}</span>
            <span>{max}</span>
          </div>
        </>
      )}
    </Field>
  );

  const money = (label: string, value: number, step: number, onChange: (v: number) => void) => (
    <Field label={label}>
      {(props) => (
        <>
          <input {...props} type="number" min={0} step={step} className="input" value={value || ''} onChange={(e) => onChange(Math.max(0, Number(e.target.value)))} />
          <p className="mt-1 text-xs text-muted">{formatVND(value)}</p>
        </>
      )}
    </Field>
  );

  return (
    <section className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Máy tính chi phí cơ hội</h2>
        <span className={risk.chip}>{risk.label}</span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-line p-3">
          {slider('Số tín chỉ học kỳ', credits, 'tín chỉ', 10, 26, (v) => setCalculator({ credits: v }))}
        </div>
        <div className="rounded-lg border border-line p-3">
          {slider('Giờ làm mỗi tuần', hoursPerWeek, 'giờ', 5, 35, (v) => setCalculator({ hoursPerWeek: v }))}
        </div>
        <div className="rounded-lg border border-line p-3">
          {money('Thù lao theo giờ (đ)', wage, 500, (v) => setCalculator({ wage: v }))}
        </div>
        <div className="rounded-lg border border-line p-3">
          {money('Học phí 1 tín chỉ (đ)', tuitionPerCredit, 10000, (v) => setCalculator({ tuitionPerCredit: v }))}
        </div>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-line bg-slate-50 p-3">
          <p className="text-xs text-muted">Thu nhập dự kiến mỗi tháng</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{formatVND(income)}</p>
          <p className="text-xs text-muted">
            {hoursPerWeek} giờ/tuần × {String(WEEKS_PER_MONTH).replace('.', ',')} tuần
          </p>
        </div>
        <div className={clsx('rounded-lg border p-3', risk.box)}>
          <p className="text-xs">Tác động học tập</p>
          <p className="mt-1 text-sm font-semibold">{risk.label}</p>
          <p className="text-[13px]">{risk.detail}</p>
        </div>
        <div className="rounded-lg border border-line bg-slate-50 p-3">
          <p className="text-xs text-muted">Số giờ làm nên giữ</p>
          <p className="mt-1 text-2xl font-bold">{suggested > 0 ? `≤ ${suggested} giờ/tuần` : 'Không nên làm thêm'}</p>
          <p className="text-xs text-muted">
            {suggested > 0 ? `Ước tính cho ${credits} tín chỉ` : `${credits} tín chỉ đã chiếm gần hết thời gian học và tự học`}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-line pt-3">
        <h3 className="text-sm font-semibold">Nếu trượt một môn 3 tín chỉ</h3>
        <dl className="mt-2 space-y-2">
          {[
            { label: 'Thu nhập một tháng làm thêm', value: income, color: 'bg-emerald-600' },
            { label: 'Học phí học lại 3 tín chỉ', value: cost, color: 'bg-red-600' },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between text-[13px]">
                <dt>{row.label}</dt>
                <dd className="font-semibold">{formatVND(row.value)}</dd>
              </div>
              <div className="h-2 rounded-sm bg-slate-100">
                <div className={clsx('h-full rounded-sm', row.color)} style={{ width: `${(row.value / largest) * 100}%` }} />
              </div>
            </div>
          ))}
        </dl>
        <p className={clsx('mt-2 text-sm font-semibold', net < 0 ? 'text-red-700' : 'text-emerald-700')}>
          {net < 0
            ? `Lỗ ròng ${formatVND(-net)}: một tháng làm thêm không đủ trả tiền học lại.`
            : `Còn lại ${formatVND(net)} sau khi trả học lại, chưa tính thời gian phải học thêm một lần.`}
        </p>
      </div>
    </section>
  );
}
