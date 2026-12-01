import { BadgeCheck, Bookmark, BookmarkCheck, CheckCircle2, Clock, MapPin, Star } from 'lucide-react';
import { useApp, useStudent } from '../../context/AppContext';
import { formatDistance, formatScore, formatWageRange, timeAgo } from '../../lib/format';
import type { Job } from '../../types';
import Avatar from '../ui/Avatar';
import { STATUS_META } from './status';

export default function JobCard({ job, onApply }: { job: Job; onApply: () => void }) {
  const { employerById, trustScoreOf, run, navigate, notify } = useApp();
  const { data, applications } = useStudent();
  const employer = employerById(job.employerId);
  const application = applications.find((a) => a.jobId === job.id);
  const saved = data.savedJobIds.includes(job.id);
  const closed = job.status === 'closed';

  const toggleSave = async () => {
    const result = await run('toggleSaveJob', { jobId: job.id });
    if (result.ok) notify(result.data.saved ? 'Đã lưu tin.' : 'Đã bỏ lưu tin.');
  };

  if (!employer) return null;

  return (
    <article className="card p-4">
      <div className="flex gap-3">
        <Avatar text={employer.logoText} size={48} square />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3">
            <h3 className="min-w-0 flex-1 basis-56 text-base font-semibold leading-snug">{job.title}</h3>
            <p className="text-sm font-semibold text-brand">{formatWageRange(job.wageMin, job.wageMax)}</p>
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px]">
            <span>{employer.name}</span>
            {employer.verified ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <BadgeCheck size={14} /> Đã xác minh
              </span>
            ) : (
              <span className="text-amber-700">Chưa xác minh</span>
            )}
            <span className="inline-flex items-center gap-1 text-muted">
              <Star size={13} className="fill-amber-500 text-amber-500" />
              {formatScore(trustScoreOf(employer.id, 'student_to_employer'))}
            </span>
          </p>
          <p className="mt-0.5 flex items-start gap-1 text-[13px] text-muted">
            <MapPin size={14} className="mt-0.5 shrink-0" />
            {job.address}, cách trường {formatDistance(job.distanceKm)}
          </p>
          <p className="flex items-start gap-1 text-[13px] text-muted">
            <Clock size={14} className="mt-0.5 shrink-0" />
            {job.shifts.map((s) => `${s.label} ${s.start} - ${s.end}`).join('; ')}
          </p>
        </div>
      </div>

      <div className="mt-3 border-l-2 border-brand bg-slate-50 px-3 py-2">
        <p className="text-xs font-semibold">Bài kiểm tra tình huống ngắn (1 phút)</p>
        <p className="mt-0.5 text-[13px] leading-5 text-slate-700">{job.microTask}</p>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className={job.zeroDeposit ? 'chip-safe' : 'chip-warn'}>
          {job.zeroDeposit ? 'Cam kết 0đ tiền cọc' : 'Chưa cam kết 0đ tiền cọc'}
        </span>
        {job.examFlexible && <span className="chip-safe">Linh hoạt lịch thi</span>}
        {job.tags.map((tag) => (
          <span key={tag} className="chip-neutral">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        {application ? (
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700">
            <CheckCircle2 size={16} />
            Đã nộp bài giải quyết
            <span className={STATUS_META[application.status].chip}>{STATUS_META[application.status].label}</span>
          </span>
        ) : (
          <span className="text-xs text-muted">Đăng {timeAgo(job.createdAt).toLowerCase()}</span>
        )}
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" className="btn-neutral" aria-pressed={saved} onClick={() => void toggleSave()}>
            {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
            {saved ? 'Đã lưu' : 'Lưu tin'}
          </button>
          {application?.status === 'invited' && (
            <button type="button" className="btn-outline" onClick={() => navigate('agreement')}>
              Xem thỏa thuận
            </button>
          )}
          {closed && !application ? (
            <span className="chip-neutral self-center">Đã đóng tin</span>
          ) : (
            <button type="button" className={application ? 'btn-outline' : 'btn-primary'} onClick={onApply}>
              {application ? 'Xem lại bài nộp' : 'Xử lý tình huống & Ứng tuyển'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
