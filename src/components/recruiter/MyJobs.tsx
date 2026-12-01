import { Megaphone, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { removeDiacritics } from '../../data/scamDetector';
import { CATEGORY_LABELS } from '../../lib/categories';
import { isActive, packageById, promotionBlocker } from '../../lib/promotion';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatDistance, formatWageRange, timeAgo } from '../../lib/format';
import type { Job } from '../../types';
import PostJobModal from '../jobs/PostJobModal';
import MediaImage from '../ui/MediaImage';
import PromoteJobModal from './PromoteJobModal';

export default function MyJobs() {
  const { intent, clearIntent, searchQuery, run, notify, navigate } = useApp();
  const { jobs, applications, promotions, media, me } = useRecruiter();
  const [posting, setPosting] = useState(false);
  const [promoting, setPromoting] = useState<Job | null>(null);

  useEffect(() => {
    if (intent?.type !== 'postJob') return;
    setPosting(true);
    clearIntent();
  }, [intent, clearIntent]);

  const fold = (text: string) => removeDiacritics(text.normalize('NFC'));
  const query = fold(searchQuery.trim());
  const visible = jobs.filter((j) => !query || fold(`${j.title} ${j.address}`).includes(query));

  const toggle = async (job: Job) => {
    const status = job.status === 'open' ? 'closed' : 'open';
    const result = await run('setJobStatus', { jobId: job.id, status });
    if (!result.ok) {
      notify(ERROR_MESSAGES[result.error], 'error');
      return;
    }
    notify(status === 'open' ? 'Đã mở lại tin.' : 'Đã đóng tin. Sinh viên mới không còn thấy tin này.');
  };

  return (
    <div className="mx-auto max-w-[780px] space-y-3">
      <header className="card flex flex-wrap items-center justify-between gap-2 p-4">
        <div>
          <h1 className="text-xl font-semibold">Tin của tôi</h1>
          <p className="text-[13px] text-muted">
            {jobs.filter((j) => j.status === 'open').length} tin đang mở trên tổng {jobs.length} tin.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setPosting(true)}>
          <Plus size={15} /> Đăng tin tuyển dụng
        </button>
      </header>

      {visible.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
          <Megaphone size={28} className="text-muted" />
          <p className="text-sm font-semibold">{query ? 'Không có tin nào khớp từ khóa' : 'Bạn chưa đăng tin nào'}</p>
          {!query && (
            <button type="button" className="btn-outline" onClick={() => setPosting(true)}>
              Đăng tin đầu tiên
            </button>
          )}
        </div>
      ) : (
        visible.map((job) => {
          const received = applications.filter((a) => a.jobId === job.id);
          const pending = received.filter((a) => a.status === 'pending').length;
          const active = promotions.find((p) => p.target.type === 'job' && p.target.jobId === job.id && isActive(p));
          const blocker = promotionBlocker(job, me);
          const cover = media.find((m) => m.id === job.imageIds[0]);
          return (
            <article key={job.id} className="card p-4">
              {cover && <MediaImage src={cover.src} alt={cover.caption} className="mb-3 aspect-[16/6] w-full rounded" />}
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="min-w-0 flex-1 text-base font-semibold">{job.title}</h2>
                <span className={job.status === 'open' ? 'chip-safe' : 'chip-neutral'}>
                  {job.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                </span>
              </div>
              <p className="text-sm font-semibold text-link">{formatWageRange(job.wageMin, job.wageMax)}</p>
              <p className="text-[13px] text-muted">
                {job.shifts.map((s) => `${s.label} ${s.start} - ${s.end}`).join('; ')}
              </p>
              <p className="text-[13px] text-muted">
                {job.address}, cách trường {formatDistance(job.distanceKm)}. Đăng {timeAgo(job.createdAt).toLowerCase()}.
              </p>
              <p className="mt-2 border-l-2 border-brand bg-slate-50 px-3 py-2 text-[13px]">{job.microTask}</p>
              <p className="mt-2 text-xs text-muted">Tệp: {CATEGORY_LABELS[job.category]}</p>
              {active ? (
                <div className="mt-2 rounded-lg border border-line p-3">
                  <p className="flex flex-wrap justify-between gap-2 text-[13px]">
                    <span className="font-semibold">Đang quảng bá gói {packageById(active.packageId)?.name}</span>
                    <span className="text-muted">
                      Còn {Math.max(0, Math.ceil((new Date(active.endsAt).getTime() - Date.now()) / 86_400_000))} ngày
                    </span>
                  </p>
                  <div className="mt-1 h-1.5 rounded-sm bg-slate-200">
                    <div className="h-full rounded-sm bg-brand" style={{ width: `${Math.min(100, (active.reach / active.reachGoal) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Đã tiếp cận {active.reach.toLocaleString('vi-VN')}/{active.reachGoal.toLocaleString('vi-VN')} lượt
                  </p>
                </div>
              ) : (
                blocker && job.status === 'open' && <p className="mt-2 text-xs text-amber-700">Chưa thể quảng bá: {blocker}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-[13px]">
                  {received.length} bài nộp{pending > 0 && `, ${pending} chờ duyệt`}
                </span>
                <div className="flex flex-wrap gap-2">
                  {!active && (
                    <button type="button" className="btn-primary" disabled={Boolean(blocker)} title={blocker ?? undefined} onClick={() => setPromoting(job)}>
                      Quảng bá tin
                    </button>
                  )}
                  <button type="button" className="btn-neutral" onClick={() => void toggle(job)}>
                    {job.status === 'open' ? 'Đóng tin' : 'Mở lại'}
                  </button>
                  <button type="button" className="btn-outline" onClick={() => navigate('applicants')}>
                    Xem ứng viên
                  </button>
                </div>
              </div>
            </article>
          );
        })
      )}

      {posting && <PostJobModal onClose={() => setPosting(false)} onPosted={() => {}} />}
      {promoting && <PromoteJobModal job={promoting} onClose={() => setPromoting(null)} />}
    </div>
  );
}
