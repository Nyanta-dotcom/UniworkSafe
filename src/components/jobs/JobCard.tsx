import clsx from 'clsx';
import { BadgeCheck, Bookmark, BookmarkCheck, CheckCircle2, Clock, MapPin, MessageSquare, Star } from 'lucide-react';
import { useApp, useStudent } from '../../context/AppContext';
import { CATEGORY_LABELS } from '../../lib/categories';
import { formatDistance, formatScore, formatWageRange, timeAgo } from '../../lib/format';
import type { Job, PackageId } from '../../types';
import Avatar from '../ui/Avatar';
import MediaImage from '../ui/MediaImage';
import { STATUS_META } from './status';

export default function JobCard({ job, tier, onApply }: { job: Job; tier?: PackageId; onApply: () => void }) {
  const { employerById, trustScoreOf, run, navigate, notify } = useApp();
  const { data, applications, media } = useStudent();
  const cover = media.find((m) => m.id === job.imageIds[0]);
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
    <article className={clsx('card overflow-hidden p-4', tier === 'premium' && '!border-brand ring-1 ring-brand')}>
      {tier && <p className="mb-2 text-xs font-semibold text-muted">Được tài trợ</p>}
      {cover && (
        <MediaImage
          src={cover.src}
          alt={`${cover.caption || 'Ảnh'} - ${employer.name}`}
          className={clsx('mb-3 w-full rounded', tier === 'premium' ? 'aspect-video' : 'aspect-[16/7]')}
        />
      )}
      <div className="flex gap-3">
        <Avatar text={employer.logoText} size={48} square />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3">
            <h3 className="min-w-0 flex-1 basis-56 text-base font-semibold leading-snug">{job.title}</h3>
            <p className="text-sm font-semibold text-link">{formatWageRange(job.wageMin, job.wageMax)}</p>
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
        <span className="chip-neutral">{CATEGORY_LABELS[job.category]}</span>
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
          {application && (
            <button type="button" className="btn-neutral" onClick={() => navigate('messages', { type: 'conversation', applicationId: application.id })}>
              <MessageSquare size={15} /> Nhắn cơ sở
            </button>
          )}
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
