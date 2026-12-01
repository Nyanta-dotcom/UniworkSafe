import { Megaphone, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { removeDiacritics } from '../../data/scamDetector';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatDistance, formatWageRange, timeAgo } from '../../lib/format';
import type { Job } from '../../types';
import PostJobModal from '../jobs/PostJobModal';

export default function MyJobs() {
  const { intent, clearIntent, searchQuery, run, notify, navigate } = useApp();
  const { jobs, applications } = useRecruiter();
  const [posting, setPosting] = useState(false);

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
          return (
            <article key={job.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="min-w-0 flex-1 text-base font-semibold">{job.title}</h2>
                <span className={job.status === 'open' ? 'chip-safe' : 'chip-neutral'}>
                  {job.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                </span>
              </div>
              <p className="text-sm font-semibold text-brand">{formatWageRange(job.wageMin, job.wageMax)}</p>
              <p className="text-[13px] text-muted">
                {job.shifts.map((s) => `${s.label} ${s.start} - ${s.end}`).join('; ')}
              </p>
              <p className="text-[13px] text-muted">
                {job.address}, cách trường {formatDistance(job.distanceKm)}. Đăng {timeAgo(job.createdAt).toLowerCase()}.
              </p>
              <p className="mt-2 border-l-2 border-brand bg-slate-50 px-3 py-2 text-[13px]">{job.microTask}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-[13px]">
                  {received.length} bài nộp{pending > 0 && `, ${pending} chờ duyệt`}
                </span>
                <div className="flex gap-2">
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
    </div>
  );
}
