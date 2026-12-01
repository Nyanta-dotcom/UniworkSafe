import { CalendarClock, ChevronRight } from 'lucide-react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { daysUntil, formatDay, formatScore, initials, timeAgo } from '../../lib/format';
import { isActive } from '../../lib/promotion';
import type { TabKey } from '../../types';
import ReviewItem from '../reputation/ReviewItem';
import { examCountdown } from '../schedule/ExamSchedule';
import Avatar from '../ui/Avatar';

export default function Dashboard() {
  const { navigate, studentById, trustScoreOf } = useApp();
  const { me, jobs, applications, agreements, reviews, settings, promotions } = useRecruiter();
  const reach = promotions.filter((p) => isActive(p) && p.reachGoal > 0).reduce((total, p) => total + p.reach, 0);
  const lookahead = settings.examLookaheadDays;

  const pending = applications.filter((a) => a.status === 'pending');
  const waiting = agreements.filter((a) => !a.acceptedAt);
  const myReviews = reviews.filter((r) => r.direction === 'student_to_employer');

  // Lịch thi của sinh viên đang làm hoặc sắp làm tại cơ sở.
  const upcomingExams = applications
    .filter((a) => a.status === 'approved' || a.status === 'invited')
    .flatMap((a) => (a.exams ?? []).map((exam) => ({ ...exam, studentId: a.studentId })))
    .filter((e, i, list) => list.findIndex((x) => x.id === e.id && x.studentId === e.studentId) === i)
    .filter((e) => daysUntil(e.date) >= 0 && daysUntil(e.date) <= lookahead)
    .sort((a, b) => a.date.localeCompare(b.date));

  const stats: { label: string; value: string; tab: TabKey }[] = [
    { label: 'Bài chờ duyệt', value: String(pending.length), tab: 'applicants' },
    { label: 'Tin đang mở', value: String(jobs.filter((j) => j.status === 'open').length), tab: 'myjobs' },
    { label: 'Biên bản chờ đồng ý', value: String(waiting.length), tab: 'agreement' },
    { label: 'Lượt tiếp cận đang chạy', value: reach.toLocaleString('vi-VN'), tab: 'myjobs' },
    { label: 'Điểm tín nhiệm', value: formatScore(trustScoreOf(me.id, 'student_to_employer')), tab: 'reputation' },
  ];

  return (
    <div className="space-y-4">
      <header className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <Avatar text={me.logoText} size={56} square />
          <div>
            <h1 className="text-xl font-semibold">{me.name}</h1>
            <p className="text-[13px] text-muted">
              {me.category}. {me.verified ? 'Cơ sở đã xác minh.' : 'Cơ sở chưa được xác minh.'}
            </p>
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={() => navigate('myjobs', { type: 'postJob' })}>
          Đăng tin tuyển dụng
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <button key={stat.label} type="button" className="card p-4 text-left hover:border-brand" onClick={() => navigate(stat.tab)}>
            <span className="block text-3xl font-semibold text-link">{stat.value}</span>
            <span className="flex items-center justify-between text-[13px] text-muted">
              {stat.label} <ChevronRight size={14} />
            </span>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="card py-3">
          <h2 className="px-4 text-base font-semibold">Chờ bạn duyệt</h2>
          {pending.length === 0 ? (
            <p className="px-4 pt-1 text-[13px] text-muted">Không còn bài nào chờ duyệt.</p>
          ) : (
            <ul className="mt-1">
              {pending.slice(0, 5).map((application) => {
                const student = studentById(application.studentId);
                return (
                  <li key={application.id}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-slate-100"
                      onClick={() => navigate('applicants')}
                    >
                      <Avatar text={initials(student?.fullName ?? '?')} size={36} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{student?.fullName}</span>
                        <span className="block truncate text-xs text-muted">
                          {jobs.find((j) => j.id === application.jobId)?.title}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-muted">{timeAgo(application.createdAt)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <CalendarClock size={18} className="text-amber-700" /> Lịch thi trong {lookahead} ngày
            </h2>
            {upcomingExams.length === 0 ? (
              <p className="mt-1 text-[13px] text-muted">Chưa có lịch thi nào của sinh viên đã duyệt hoặc mời ký.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {upcomingExams.map((exam) => (
                  <li key={`${exam.studentId}-${exam.id}`} className="flex items-start justify-between gap-2 text-[13px]">
                    <span>
                      <span className="block font-semibold">{studentById(exam.studentId)?.fullName}</span>
                      {exam.subject}, {formatDay(exam.date)}
                    </span>
                    <span className={examCountdown(exam.date).className}>{examCountdown(exam.date).text}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card px-4 py-3">
            <h2 className="text-base font-semibold">Đánh giá mới từ sinh viên</h2>
            {myReviews.length === 0 ? (
              <p className="mt-1 text-[13px] text-muted">Chưa có đánh giá.</p>
            ) : (
              <ReviewItem review={myReviews[0]} />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
