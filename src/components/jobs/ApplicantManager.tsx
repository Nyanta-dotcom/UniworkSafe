import { Check, FileSignature, Inbox, MessageSquare, X } from 'lucide-react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { initials, timeAgo } from '../../lib/format';
import type { Application, ApplicationStatus } from '../../types';
import Avatar from '../ui/Avatar';
import ApplicantSchedule from './ApplicantSchedule';
import { STATUS_META } from './status';

export default function ApplicantManager({ jobId, status }: { jobId: string; status: ApplicationStatus | 'all' }) {
  const { studentById, run, navigate, notify } = useApp();
  const { jobs, applications: all, agreements, boostedApplicationIds } = useRecruiter();
  const priority = (a: Application) => Number(a.status === 'pending') * 2 + Number(boostedApplicationIds.includes(a.id));
  const applications = all
    .filter((a) => (jobId === 'all' || a.jobId === jobId) && (status === 'all' || a.status === status))
    .sort((a, b) => priority(b) - priority(a));

  if (applications.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
        <Inbox size={28} className="text-muted" />
        <p className="text-sm font-semibold">Không có bài nộp nào ở mục này</p>
        <p className="text-[13px] text-muted">Bài xử lý tình huống của sinh viên sẽ xuất hiện tại đây.</p>
      </div>
    );
  }

  const change = async (application: Application, next: ApplicationStatus, message: string) => {
    const result = await run('setApplicationStatus', { id: application.id, status: next });
    notify(result.ok ? message : ERROR_MESSAGES[result.error], result.ok ? 'success' : 'error');
  };

  return (
    <section aria-label="Quản lý ứng viên" className="space-y-3">
      {applications.map((application) => {
        const student = studentById(application.studentId);
        const job = jobs.find((j) => j.id === application.jobId);
        if (!student || !job) return null;
        const meta = STATUS_META[application.status];
        const agreement = agreements.find((a) => a.applicationId === application.id);
        const locked = Boolean(agreement?.acceptedAt);

        return (
          <article key={application.id} className="card p-4">
            <div className="flex flex-wrap items-start gap-3">
              <Avatar text={initials(student.fullName)} size={44} />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">{student.fullName}</h3>
                <p className="text-xs text-muted">
                  Năm {student.year}, {student.major}, {student.university}
                </p>
                <p className="text-xs text-muted">
                  Ứng tuyển: {job.title}. Nộp {timeAgo(application.createdAt).toLowerCase()}.
                </p>
                <p className="text-xs text-muted">
                  {student.phone
                    ? `MSSV ${student.studentId}, điện thoại ${student.phone}`
                    : 'Số điện thoại và MSSV hiện sau khi duyệt hoặc mời ký, hoặc sau khi đồng ý nếu sinh viên chọn như vậy.'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold leading-none text-link">{student.reliabilityScore}%</p>
                <p className="text-xs text-muted">Độ tin cậy</p>
              </div>
            </div>

            <p className="mt-3 text-xs text-muted">Câu hỏi: {job.microTask}</p>
            <p className="mt-2 border-l-2 border-slate-300 bg-slate-50 px-3 py-2 text-[13px] leading-5">{application.answer}</p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
              <span>Ca mong muốn: {application.preferredShifts.join(', ')}</span>
              <span className={meta.chip}>{meta.label}</span>
              {boostedApplicationIds.includes(application.id) && <span className="chip-warn">Ưu tiên (trả phí)</span>}
              {agreement && (
                <span className={locked ? 'chip-safe' : 'chip-neutral'}>
                  {locked ? 'Sinh viên đã đồng ý biên bản' : 'Biên bản chờ sinh viên đồng ý'}
                </span>
              )}
            </p>
            <ApplicantSchedule application={application} job={job} />

            <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
              <button
                type="button"
                className="btn-primary"
                disabled={locked || application.status === 'approved'}
                onClick={() => void change(application, 'approved', `Đã duyệt ca cho ${student.fullName}.`)}
              >
                <Check size={15} /> Duyệt ca
              </button>
              <button
                type="button"
                className="btn-neutral"
                disabled={locked || application.status === 'rejected'}
                onClick={() => void change(application, 'rejected', `Đã từ chối bài của ${student.fullName}.`)}
              >
                <X size={15} /> Từ chối
              </button>
              <button
                type="button"
                className="btn-outline"
                disabled={application.status === 'rejected'}
                onClick={() => navigate('agreement', { type: 'agreement', applicationId: application.id })}
              >
                <FileSignature size={15} />
                {agreement ? 'Mở thỏa thuận A4' : 'Mời ký thỏa thuận A4'}
              </button>
              <button type="button" className="btn-neutral" onClick={() => navigate('messages', { type: 'conversation', applicationId: application.id })}>
                <MessageSquare size={15} /> Nhắn tin
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
