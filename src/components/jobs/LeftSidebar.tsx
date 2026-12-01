import clsx from 'clsx';
import { BookOpen, Bookmark, FileText, Send, Star } from 'lucide-react';
import { useApp, useStudent } from '../../context/AppContext';
import { GUIDES, type Guide } from '../../data/guides';
import { formatScore, initials } from '../../lib/format';
import type { JobFilter } from '../../types';
import Avatar from '../ui/Avatar';
import Banner from '../ui/Banner';
import HoursBar from '../schedule/HoursBar';

interface Props {
  filter: JobFilter;
  onFilter: (filter: JobFilter) => void;
  onOpenGuide: (guide: Guide) => void;
}

export default function LeftSidebar({ filter, onFilter, onOpenGuide }: Props) {
  const { availableHours, trustScoreOf, navigate } = useApp();
  const { me: student, data, applications, agreements } = useStudent();
  const score = trustScoreOf(student.id, 'employer_to_student');

  const rowClass = 'flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] hover:bg-slate-100';

  return (
    <aside className="space-y-2 md:sticky md:top-[72px]">
      <section className="card overflow-hidden">
        <Banner className="h-14" />
        <div className="px-3 pb-3">
          <button type="button" onClick={() => navigate('profile')} className="-mt-9 block text-left" aria-label="Xem hồ sơ">
            <Avatar text={initials(student.fullName)} size={68} className="relative border-2 !border-white" />
          </button>
          <h2 className="mt-2 text-base font-semibold leading-snug">{student.fullName}</h2>
          <p className="text-xs text-slate-700">
            Sinh viên năm {student.year}, {student.major}
          </p>
          <p className="text-xs text-muted">{student.university}</p>
        </div>

        <div className="space-y-2 border-t border-line px-3 py-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">Điểm tín nhiệm</span>
            <span className="flex items-center gap-1 font-semibold text-brand">
              <Star size={13} className="fill-brand" />
              {formatScore(score)} / 5.0
            </span>
          </div>
          <HoursBar hours={availableHours} limit={student.weeklyLimit} />
        </div>

        <button type="button" className={clsx(rowClass, 'border-t border-line font-semibold')} onClick={() => navigate('agreement')}>
          <FileText size={15} className="text-muted" />
          Biên bản của tôi ({agreements.length})
        </button>
      </section>

      <section className="card py-1" aria-label="Bộ lọc nhanh">
          <h2 className="px-3 py-1.5 text-[13px] font-semibold">Bộ lọc nhanh</h2>
          {(
            [
              { key: 'saved', label: `Tin đã lưu (${data.savedJobIds.length})`, icon: Bookmark },
              { key: 'applied', label: `Đã nộp bài (${applications.length})`, icon: Send },
            ] as const
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              className={clsx(rowClass, filter === key && 'bg-brand-soft font-semibold text-brand')}
              onClick={() => onFilter(filter === key ? 'all' : key)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
      </section>

      <section className="card hidden py-1 md:block">
        <h2 className="px-3 py-1.5 text-[13px] font-semibold">Cẩm nang sinh viên</h2>
        {GUIDES.map((guide) => (
          <button key={guide.id} type="button" className={rowClass} onClick={() => onOpenGuide(guide)}>
            <BookOpen size={15} className="shrink-0 text-muted" />
            {guide.title}
          </button>
        ))}
      </section>
    </aside>
  );
}
