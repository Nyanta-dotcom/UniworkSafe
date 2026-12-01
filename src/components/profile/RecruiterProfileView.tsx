import { BadgeCheck, CheckCircle2, MapPin, Pencil, Phone, Star } from 'lucide-react';
import { useState } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { formatDistance, formatScore, formatWageRange } from '../../lib/format';
import ReviewItem from '../reputation/ReviewItem';
import Avatar from '../ui/Avatar';
import Banner from '../ui/Banner';
import MediaImage from '../ui/MediaImage';
import MediaLibrary from './MediaLibrary';
import EditRecruiterModal from './EditRecruiterModal';

export default function RecruiterProfileView() {
  const { trustScoreOf, navigate } = useApp();
  const { me: recruiter, jobs: allJobs, reviews: allReviews, media } = useRecruiter();
  const cover = media.find((m) => m.kind === 'store');
  const [editing, setEditing] = useState(false);
  const jobs = allJobs.filter((j) => j.status === 'open');
  const reviews = allReviews.filter((r) => r.direction === 'student_to_employer' && r.targetId === recruiter.id);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-3">
        <section className="card overflow-hidden">
          {cover ? <MediaImage src={cover.src} alt={cover.caption} className="h-44 w-full" /> : <Banner className="h-44" />}
          <div className="px-6 pb-5">
            <Avatar text={recruiter.logoText} size={120} square className="relative -mt-16 border-4 !border-surface" />
            <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold">
                  {recruiter.name}
                  {recruiter.verified && (
                    <span className="chip-safe">
                      <BadgeCheck size={13} /> Cơ sở đã xác minh
                    </span>
                  )}
                </h1>
                <p className="text-sm">{recruiter.category}</p>
                <p className="text-sm text-muted">Người quản lý: {recruiter.managerName}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm">
                  <Phone size={14} className="text-muted" /> {recruiter.phone}
                </p>
                <p className="flex items-start gap-1.5 text-sm">
                  <MapPin size={14} className="mt-1 shrink-0 text-muted" /> {recruiter.address}
                </p>
                <p className="text-sm text-muted">
                  Cách {recruiter.campusName} {formatDistance(recruiter.distanceKm)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-primary" onClick={() => setEditing(true)}>
                  <Pencil size={14} /> Chỉnh sửa thông tin cơ sở
                </button>
                <button type="button" className="btn-outline" onClick={() => navigate('myjobs', { type: 'postJob' })}>
                  Đăng tin tuyển dụng
                </button>
              </div>
            </div>
          </div>
        </section>

        <MediaLibrary />

        <section className="card px-6 py-4">
          <h2 className="text-lg font-semibold">Cam kết với sinh viên</h2>
          {recruiter.commitments.length === 0 ? (
            <p className="mt-1 text-sm text-muted">Chưa có cam kết. Thêm cam kết để tăng độ tin cậy của cơ sở.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {recruiter.commitments.map((commitment) => (
                <li key={commitment} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                  {commitment}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card px-6 py-4">
          <h2 className="text-lg font-semibold">Tin đang tuyển ({jobs.length})</h2>
          {jobs.length === 0 ? (
            <p className="mt-1 text-sm text-muted">Chưa có tin nào đang tuyển.</p>
          ) : (
            <ul className="divide-y divide-line">
              {jobs.map((job) => (
                <li key={job.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-sm font-semibold">{job.title}</p>
                    <p className="text-xs text-muted">{job.shifts.map((s) => `${s.label} ${s.start} - ${s.end}`).join('; ')}</p>
                  </div>
                  <p className="text-sm font-semibold text-link">{formatWageRange(job.wageMin, job.wageMax)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="space-y-3">
        <section className="card p-4">
          <h2 className="text-sm font-semibold">Điểm tín nhiệm cơ sở</h2>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-link">
            <Star size={20} className="fill-link" /> {formatScore(trustScoreOf(recruiter.id, 'student_to_employer'))} / 5.0
          </p>
          <p className="text-xs text-muted">Từ {reviews.length} đánh giá của sinh viên</p>
        </section>
        <section className="card px-4 py-3">
          <h2 className="text-sm font-semibold">Sinh viên nói gì gần đây</h2>
          {reviews.length === 0 ? (
            <p className="mt-1 text-[13px] text-muted">Chưa có đánh giá.</p>
          ) : (
            <div className="divide-y divide-line">
              {reviews.slice(0, 3).map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </div>
          )}
          <button type="button" className="btn-ghost -ml-2" onClick={() => navigate('reputation')}>
            Xem tất cả đánh giá
          </button>
        </section>
      </aside>

      {editing && <EditRecruiterModal onClose={() => setEditing(false)} />}
    </div>
  );
}
