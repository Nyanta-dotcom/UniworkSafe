import { Copy, Printer } from 'lucide-react';
import { useEffect } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { DAYS, freeRanges } from '../../lib/calc';
import { daysUntil, formatDate, formatDay, initials } from '../../lib/format';
import Avatar from '../ui/Avatar';
import Modal from '../ui/Modal';

export default function AvailabilityCardModal({ onClose }: { onClose: () => void }) {
  const { availableHours, notify } = useApp();
  const { me: student, data } = useStudent();
  const { timetable } = data;
  const today = formatDate(new Date().toISOString());
  const rows = DAYS.map((day) => ({ day: day.label, ranges: freeRanges(timetable[day.key]) }));
  const exams = data.exams.filter((e) => daysUntil(e.date) >= 0);

  useEffect(() => {
    document.body.classList.add('print-card');
    return () => document.body.classList.remove('print-card');
  }, []);

  const asText = [
    `LỊCH RẢNH - ${student.fullName} (${student.university})`,
    `Điện thoại: ${student.phone}`,
    ...rows.filter((r) => r.ranges.length > 0).map((r) => `${r.day}: ${r.ranges.join(', ')}`),
    `Tổng: ${availableHours} giờ/tuần. Không nhận ca sau 22:00.`,
    ...(exams.length > 0 ? ['Lịch thi:', ...exams.map((e) => `- ${e.subject}: ${formatDay(e.date)}`)] : []),
    `Cập nhật ngày ${today}`,
  ].join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asText);
      notify('Đã sao chép lịch rảnh.');
    } catch {
      notify('Trình duyệt không cho sao chép. Hãy bôi đen nội dung thẻ để sao chép.', 'error');
    }
  };

  return (
    <Modal
      size="sm"
      title="Thẻ lịch rảnh"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-neutral" onClick={() => window.print()}>
            <Printer size={15} /> In thẻ
          </button>
          <button type="button" className="btn-primary" onClick={copy}>
            <Copy size={15} /> Sao chép
          </button>
        </>
      }
    >
      <div className="rounded-lg border border-line">
        <div className="flex items-center gap-3 border-b border-line p-3">
          <Avatar text={initials(student.fullName)} size={44} />
          <div className="min-w-0">
            <p className="text-sm font-semibold">{student.fullName}</p>
            <p className="text-xs text-muted">{student.university}</p>
            <p className="text-xs text-muted">{student.phone}</p>
          </div>
        </div>
        <table className="w-full text-[13px]">
          <caption className="sr-only">Khung giờ rảnh theo ngày</caption>
          <tbody>
            {rows.map((row) => (
              <tr key={row.day} className="border-b border-line">
                <th scope="row" className="w-24 px-3 py-1.5 text-left font-medium">
                  {row.day}
                </th>
                <td className="px-3 py-1.5">
                  {row.ranges.length > 0 ? row.ranges.join(', ') : <span className="text-muted">Không nhận ca</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {exams.length > 0 && (
          <div className="border-b border-line px-3 py-2 text-[13px]">
            <p className="font-medium">Lịch thi (xin đổi ca)</p>
            {exams.map((e) => (
              <p key={e.id}>
                {e.subject}: {formatDay(e.date)}
              </p>
            ))}
          </div>
        )}
        <p className="px-3 py-2 text-xs text-muted">
          Tổng {availableHours} giờ/tuần. Không nhận ca sau 22:00. Cập nhật ngày {today}.
        </p>
      </div>
      {availableHours > student.weeklyLimit && (
        <p className="no-print mt-2 text-xs text-red-700">
          Lịch này vượt giới hạn {student.weeklyLimit} giờ/tuần. Nên bớt giờ trước khi gửi cho cơ sở.
        </p>
      )}
    </Modal>
  );
}
