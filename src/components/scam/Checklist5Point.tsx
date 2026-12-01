import clsx from 'clsx';
import { useApp, useStudent } from '../../context/AppContext';

const QUESTIONS = [
  'Cơ sở có địa chỉ cụ thể và bạn đến xem trực tiếp được?',
  'Cơ sở không yêu cầu đặt cọc hay đóng bất kỳ khoản phí nào?',
  'Cơ sở không giữ bản chính giấy tờ tùy thân của bạn?',
  'Công việc, tiền công, ca làm và ngày trả lương được nêu rõ?',
  'Cơ sở đồng ý ghi thỏa thuận bằng văn bản và tôn trọng lịch thi?',
];

export default function Checklist5Point() {
  const { run } = useApp();
  const { data } = useStudent();
  const setChecklist = (index: number, value: boolean) => run('setChecklist', { index, value });
  const passed = data.checklist.filter(Boolean).length;
  const complete = passed === QUESTIONS.length;

  return (
    <section className="card p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Tự kiểm tra 5 điểm</h2>
        <span className={complete ? 'chip-safe' : 'chip-neutral'}>
          Đạt {passed}/{QUESTIONS.length}
        </span>
      </div>
      <ul className="mt-2 space-y-2">
        {QUESTIONS.map((question, index) => (
          <li key={question}>
            <label className="flex cursor-pointer items-start gap-2 text-[13px] leading-5">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                checked={data.checklist[index] ?? false}
                onChange={(e) => setChecklist(index, e.target.checked)}
              />
              {question}
            </label>
          </li>
        ))}
      </ul>
      <p className={clsx('mt-3 text-xs', complete ? 'text-emerald-700' : 'text-muted')}>
        {complete ? 'Đủ điều kiện cơ bản để tiến tới thỏa thuận.' : 'Chỉ nhận việc khi cả 5 điểm đều đạt.'}
      </p>
      {passed > 0 && (
        <button type="button" className="btn-ghost -ml-2 mt-1" onClick={async () => {
          for (let i = 0; i < QUESTIONS.length; i += 1) await setChecklist(i, false);
        }}>
          Kiểm tra cơ sở khác
        </button>
      )}
    </section>
  );
}
