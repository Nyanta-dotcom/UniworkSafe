import clsx from 'clsx';
import { CalendarClock, FileSignature, SearchX, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import type { Guide } from '../../data/guides';
import { removeDiacritics } from '../../data/scamDetector';
import { rankJobs } from '../../lib/feed';
import { daysUntil, formatDay, initials } from '../../lib/format';
import type { Job, JobFilter } from '../../types';
import Avatar from '../ui/Avatar';
import CategoryPicker from './CategoryPicker';
import JobCard from './JobCard';
import LeftSidebar from './LeftSidebar';
import MicroTaskModal from './MicroTaskModal';
import RightSidebar from './RightSidebar';

const FILTERS: { key: JobFilter; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'near', label: 'Gần trường' },
  { key: 'exam', label: 'Linh hoạt lịch thi' },
  { key: 'nodeposit', label: 'Không cọc' },
];

/** Bảng việc làm của sinh viên. */
export default function JobBoard({ onOpenGuide }: { onOpenGuide: (guide: Guide) => void }) {
  const { navigate, searchQuery, setSearchQuery, employerById, run } = useApp();
  const { me, data, jobs, applications, agreements, settings, sponsored } = useStudent();
  const interests = settings.jobInterests;
  const [showAll, setShowAll] = useState(false);
  const seen = useRef(new Set<string>());
  const [filter, setFilter] = useState<JobFilter>('all');
  const [taskJob, setTaskJob] = useState<Job | null>(null);

  const waiting = settings.remindAgreements ? agreements.filter((a) => !a.acceptedAt) : [];
  const examsSoon = settings.examReminderDays
    ? data.exams.filter((e) => daysUntil(e.date) >= 0 && daysUntil(e.date) <= settings.examReminderDays)
    : [];
  const query = removeDiacritics(searchQuery.trim().normalize('NFC'));

  const matchesQuery = (job: Job) => {
    if (!query) return true;
    const haystack = `${job.title} ${employerById(job.employerId)?.name ?? ''} ${job.address}`;
    return removeDiacritics(haystack.normalize('NFC')).includes(query);
  };

  const matchesFilter = (job: Job) => {
    switch (filter) {
      case 'near':
        return job.distanceKm <= 1;
      case 'exam':
        return job.examFlexible;
      case 'nodeposit':
        return job.zeroDeposit;
      case 'saved':
        return data.savedJobIds.includes(job.id);
      case 'applied':
        return applications.some((a) => a.jobId === job.id);
      default:
        return true;
    }
  };

  // Xem tin đã lưu hoặc đã nộp thì không lọc theo tệp.
  const ignoreInterests = showAll || filter === 'saved' || filter === 'applied';
  const feed = rankJobs(
    jobs.filter((j) => matchesFilter(j) && matchesQuery(j)),
    { interests, showAll: ignoreInterests, sponsored },
  );
  const hidden = ignoreInterests ? 0 : jobs.filter((j) => matchesFilter(j) && matchesQuery(j)).length - feed.length;

  const sponsoredShown = feed.filter((item) => item.tier).map((item) => item.job.id).join(',');
  useEffect(() => {
    const fresh = sponsoredShown.split(',').filter((id) => id && !seen.current.has(id));
    if (fresh.length === 0) return;
    fresh.forEach((id) => seen.current.add(id));
    void run('recordImpressions', { jobIds: fresh });
  }, [sponsoredShown, run]);

  const quickActions = [
    { label: 'Thẩm định tin', icon: ShieldCheck, color: 'text-emerald-700', run: () => navigate('scam') },
    { label: 'Biên bản của tôi', icon: FileSignature, color: 'text-link', run: () => navigate('agreement') },
    { label: 'Kiểm tra lịch rảnh', icon: CalendarClock, color: 'text-amber-700', run: () => navigate('schedule') },
  ];

  return (
    <div className="grid items-start gap-5 md:grid-cols-[225px_minmax(0,1fr)] lg:grid-cols-[225px_minmax(0,1fr)_300px]">
      <LeftSidebar filter={filter} onFilter={setFilter} onOpenGuide={onOpenGuide} />

      <div className="min-w-0 space-y-3">
        <section className="card px-4 py-3" aria-label="Thao tác nhanh">
          <div className="flex items-center gap-2">
            <Avatar text={initials(me.fullName)} size={44} />
            <button
              type="button"
              onClick={() => navigate('scam')}
              className="h-11 flex-1 rounded-full border border-slate-300 px-4 text-left text-sm font-semibold text-muted hover:bg-slate-100"
            >
              Bạn muốn thẩm định tin tuyển dụng nào?
            </button>
          </div>
          <div className="mt-2 flex flex-wrap justify-around gap-1">
            {quickActions.map(({ label, icon: Icon, color, run }) => (
              <button key={label} type="button" className="btn-ghost" onClick={run}>
                <Icon size={18} className={color} />
                {label}
              </button>
            ))}
          </div>
        </section>

        {examsSoon.length > 0 && (
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-[13px] text-amber-900">
              Sắp thi: {examsSoon.map((e) => `${e.subject} (${formatDay(e.date)})`).join(', ')}. Báo cơ sở đổi ca nếu bị trùng.
            </p>
            <button type="button" className="btn-outline" onClick={() => navigate('schedule')}>
              Xem lịch thi
            </button>
          </section>
        )}

        {applications.length > 0 && (
          <section className="card flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Bạn đã nộp {applications.length} bài xử lý tình huống</p>
              <p className="text-[13px] text-muted">
                {waiting.length > 0
                  ? `${waiting.length} biên bản đang chờ bạn đọc và đồng ý.`
                  : 'Cơ sở sẽ phản hồi sau khi xem bài.'}
              </p>
            </div>
            {waiting.length > 0 && (
              <button type="button" className="btn-primary" onClick={() => navigate('agreement')}>
                Xem thỏa thuận
              </button>
            )}
          </section>
        )}

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc việc làm">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              className={clsx('pill', filter === key && 'pill-active')}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto text-xs text-muted">{feed.length} việc làm phù hợp</span>
        </div>

        <section className="card px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13px] font-semibold">Loại việc bạn quan tâm</h2>
            {interests.length > 0 && (
              <button type="button" className="btn-ghost !py-0.5" aria-pressed={showAll} onClick={() => setShowAll(!showAll)}>
                {showAll ? 'Chỉ xem đúng tệp' : `Xem tất cả tin${hidden ? ` (+${hidden})` : ''}`}
              </button>
            )}
          </div>
          <div className="mt-2">
            <CategoryPicker value={interests} onChange={(jobInterests) => void run('updateSettings', { jobInterests })} />
          </div>
          {interests.length === 0 && <p className="mt-1 text-xs text-muted">Chưa chọn tệp nào nên đang hiện mọi tin.</p>}
        </section>

        {feed.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
            <SearchX size={28} className="text-muted" />
            <p className="text-sm font-semibold">Chưa có tin nào khớp</p>
            <p className="text-[13px] text-muted">Thử bỏ bộ lọc hoặc đổi từ khóa tìm kiếm.</p>
            <button
              type="button"
              className="btn-outline mt-1"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
                setShowAll(true);
              }}
            >
              Bỏ bộ lọc
            </button>
          </div>
        ) : (
          feed.map(({ job, tier }) => <JobCard key={job.id} job={job} tier={tier} onApply={() => setTaskJob(job)} />)
        )}
      </div>

      <RightSidebar onOpenGuide={onOpenGuide} />

      {taskJob && <MicroTaskModal job={taskJob} onClose={() => setTaskJob(null)} />}
    </div>
  );
}
