import { Mail, Pencil, Phone, ShieldCheck, Star } from 'lucide-react';
import { useState } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { formatDate, formatScore, initials } from '../../lib/format';
import { isEduEmail } from '../../lib/validation';
import { STATUS_META } from '../jobs/status';
import ReviewItem from '../reputation/ReviewItem';
import HoursBar from '../schedule/HoursBar';
import Avatar from '../ui/Avatar';
import Banner from '../ui/Banner';
import EditStudentModal from './EditStudentModal';

export default function StudentProfileView() {
  const { availableHours, trustScoreOf, employerById, navigate } = useApp();
  const { me: student, applications, jobs, reviews: allReviews } = useStudent();
  const [editing, setEditing] = useState(false);
  const score = trustScoreOf(student.id, 'employer_to_student');
  const reviews = allReviews.filter((r) => r.direction === 'employer_to_student' && r.targetId === student.id);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-3">
        <section className="card overflow-hidden">
          <Banner className="h-44" />
          <div className="px-6 pb-5">
            <Avatar text={initials(student.fullName)} size={140} className="relative -mt-[88px] border-4 border-white" />
            <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold">
                  {student.fullName}
                  {isEduEmail(student.email) && (
                    <span className="chip-safe">
                      <ShieldCheck size={13} /> Đã xác thực email trường
                    </span>
                  )}
                </h1>
                <p className="text-sm">
                  Sinh viên năm {student.year}, ngành {student.major}
                </p>
                <p className="text-sm text-muted">{student.university}</p>
                <p className="text-sm text-muted">Mã số sinh viên: {student.studentId}</p>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} className="text-muted" /> {student.phone}
                  </span>
                  <span className="flex items-center gap-1.5 break-all">
                    <Mail size={14} className="text-muted" /> {student.email}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-primary" onClick={() => setEditing(true)}>
                  <Pencil size={14} /> Chỉnh sửa hồ sơ
                </button>
                <button type="button" className="btn-outline" onClick={() => navigate('schedule')}>
                  Cập nhật lịch rảnh
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="card px-6 py-4">
          <h2 className="text-lg font-semibold">Giới thiệu</h2>
          <p className="mt-1 max-w-[75ch] whitespace-pre-wrap text-sm leading-6">
            {student.bio || 'Chưa có giới thiệu. Thêm vài dòng để nhà tuyển dụng hiểu bạn hơn.'}
          </p>
        </section>

        <section className="card px-6 py-4">
          <h2 className="text-lg font-semibold">Bài xử lý tình huống đã nộp</h2>
          {applications.length === 0 ? (
            <div className="py-4">
              <p className="text-sm text-muted">Bạn chưa nộp bài nào.</p>
              <button type="button" className="btn-outline mt-2" onClick={() => navigate('jobs')}>
                Xem việc làm
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {applications.map((application) => {
                const job = jobs.find((j) => j.id === application.jobId);
                if (!job) return null;
                return (
                  <li key={application.id} className="py-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{job.title}</p>
                        <p className="text-xs text-muted">
                          {employerById(job.employerId)?.name}, nộp ngày {formatDate(application.createdAt)}
                        </p>
                      </div>
                      <span className={STATUS_META[application.status].chip}>{STATUS_META[application.status].label}</span>
                    </div>
                    <p className="mt-1 text-[13px] leading-5 text-slate-700">{application.answer}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <aside className="space-y-3">
        <section className="card p-4">
          <h2 className="text-sm font-semibold">Điểm tín nhiệm</h2>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-brand">
            <Star size={20} className="fill-brand" /> {formatScore(score)} / 5.0
          </p>
          <p className="text-xs text-muted">Từ {reviews.length} đánh giá của nhà tuyển dụng</p>
        </section>
        <section className="card space-y-2 p-4">
          <h2 className="text-sm font-semibold">Giờ làm an toàn trong tuần</h2>
          <HoursBar hours={availableHours} limit={student.weeklyLimit} />
          <p className="text-xs text-muted">Còn {Math.max(0, student.weeklyLimit - availableHours)} giờ trước khi chạm giới hạn.</p>
        </section>
        <section className="card px-4 py-3">
          <h2 className="text-sm font-semibold">Nhận xét gần đây</h2>
          {reviews.length === 0 ? (
            <p className="mt-1 text-[13px] text-muted">Chưa có nhận xét.</p>
          ) : (
            <div className="divide-y divide-line">
              {reviews.slice(0, 2).map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </div>
          )}
          <button type="button" className="btn-ghost -ml-2" onClick={() => navigate('reputation')}>
            Xem tất cả đánh giá
          </button>
        </section>
      </aside>

      {editing && <EditStudentModal onClose={() => setEditing(false)} />}
    </div>
  );
}
