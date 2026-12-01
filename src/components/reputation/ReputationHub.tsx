import clsx from 'clsx';
import { useState } from 'react';
import { useApp, useSession } from '../../context/AppContext';
import { formatScore } from '../../lib/format';
import type { ReviewDirection, Snapshot } from '../../types';
import StarRating from '../ui/StarRating';
import AddReviewModal from './AddReviewModal';
import { CRITERIA } from './criteria';
import ReviewItem from './ReviewItem';

interface View {
  key: string;
  label: string;
  direction: ReviewDirection;
  targets: { id: string; name: string }[];
  canWrite: boolean;
  emptyHint: string;
}

/** Mỗi vai trò có hai góc nhìn: một để viết đánh giá, một để xem đánh giá về mình. */
function viewsFor(session: Snapshot): View[] {
  if (session.role === 'student') {
    return [
      {
        key: 'employers',
        label: 'Đánh giá cơ sở',
        direction: 'student_to_employer',
        targets: session.employers.map((e) => ({ id: e.id, name: e.name })),
        canWrite: true,
        emptyHint: 'Chưa có đánh giá. Hãy ghi nhận trải nghiệm của bạn.',
      },
      {
        key: 'me',
        label: 'Đánh giá về tôi',
        direction: 'employer_to_student',
        targets: [{ id: session.me.id, name: session.me.fullName }],
        canWrite: false,
        emptyHint: 'Chưa có cơ sở nào đánh giá bạn.',
      },
    ];
  }
  const eligible = new Set(
    session.applications.filter((a) => a.status === 'approved' || a.status === 'invited').map((a) => a.studentId),
  );
  return [
    {
      key: 'me',
      label: 'Đánh giá về cơ sở',
      direction: 'student_to_employer',
      targets: [{ id: session.me.id, name: session.me.name }],
      canWrite: false,
      emptyHint: 'Chưa có sinh viên nào đánh giá cơ sở.',
    },
    {
      key: 'students',
      label: 'Đánh giá sinh viên',
      direction: 'employer_to_student',
      targets: session.students.filter((s) => eligible.has(s.id)).map((s) => ({ id: s.id, name: s.fullName })),
      canWrite: true,
      emptyHint: 'Chưa có đánh giá. Chỉ đánh giá được sinh viên đã duyệt ca hoặc mời ký.',
    },
  ];
}

export default function ReputationHub() {
  const { trustScoreOf } = useApp();
  const session = useSession();
  const views = viewsFor(session);
  const [viewKey, setViewKey] = useState(views[0].key);
  const [selected, setSelected] = useState('all');
  const [adding, setAdding] = useState(false);

  const view = views.find((v) => v.key === viewKey) ?? views[0];
  const { direction, targets } = view;
  const targetIds = new Set(targets.map((t) => t.id));
  const nameOf = (id: string) => targets.find((t) => t.id === id)?.name ?? '';
  const inView = session.reviews.filter((r) => r.direction === direction && targetIds.has(r.targetId));
  const reviews = selected === 'all' ? inView : inView.filter((r) => r.targetId === selected);

  return (
    <div className="space-y-3">
      <header className="card">
        <div className="px-4 pt-3">
          <h1 className="text-xl font-semibold">Hồ sơ tín nhiệm</h1>
          <p className="text-[13px] text-muted">Hai bên cùng đánh giá để uy tín được ghi nhận công bằng.</p>
        </div>
        <div role="tablist" className="mt-2 flex flex-wrap border-t border-line px-2">
          {views.map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              aria-selected={view.key === v.key}
              onClick={() => {
                setViewKey(v.key);
                setSelected('all');
              }}
              className={clsx(
                'border-b-2 px-3 py-2.5 text-sm font-semibold',
                view.key === v.key ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-slate-900',
              )}
            >
              {v.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid items-start gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
        <section className="card py-2">
          <h2 className="px-4 py-1 text-sm font-semibold">Điểm tổng hợp</h2>
          {targets.length > 1 && (
            <button
              type="button"
              aria-pressed={selected === 'all'}
              className={clsx('w-full px-4 py-2 text-left text-[13px] font-semibold', selected === 'all' ? 'bg-brand-soft text-brand' : 'hover:bg-slate-100')}
              onClick={() => setSelected('all')}
            >
              Tất cả ({inView.length} đánh giá)
            </button>
          )}
          {targets.length === 0 && <p className="px-4 py-2 text-[13px] text-muted">Chưa có đối tượng nào để đánh giá.</p>}
          {targets.map((target) => {
            const count = inView.filter((r) => r.targetId === target.id).length;
            const score = trustScoreOf(target.id, direction);
            return (
              <button
                key={target.id}
                type="button"
                aria-pressed={selected === target.id}
                className={clsx('w-full px-4 py-2 text-left', selected === target.id ? 'bg-brand-soft' : 'hover:bg-slate-100')}
                onClick={() => setSelected(target.id)}
              >
                <span className="flex justify-between gap-2 text-[13px]">
                  <span className="font-medium">{target.name}</span>
                  <span className="font-semibold">{formatScore(score)}</span>
                </span>
                <span className="flex items-center gap-2 text-xs text-muted">
                  <StarRating value={score} label={target.name} size={12} />
                  {count > 0 ? `${count} đánh giá` : 'Điểm khởi tạo'}
                </span>
              </button>
            );
          })}
        </section>

        <section className="card px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">{selected === 'all' ? 'Đánh giá gần đây' : nameOf(selected)}</h2>
            {view.canWrite && (
              <button type="button" className="btn-primary" disabled={targets.length === 0} onClick={() => setAdding(true)}>
                Thêm đánh giá
              </button>
            )}
          </div>

          {reviews.length > 0 && (
            <dl className="mt-3 grid gap-2 sm:grid-cols-3">
              {CRITERIA[direction].map((criterion) => {
                const average = reviews.reduce((sum, r) => sum + (r.ratings[criterion.key] ?? 0), 0) / reviews.length;
                return (
                  <div key={criterion.key} className="rounded-lg border border-line bg-slate-50 p-2.5">
                    <dt className="text-xs text-muted">{criterion.label}</dt>
                    <dd className="text-lg font-semibold">{formatScore(average)} / 5</dd>
                  </div>
                );
              })}
            </dl>
          )}

          {reviews.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-muted">{view.emptyHint}</p>
          ) : (
            <div className="mt-2 divide-y divide-line">
              {reviews.map((review) => (
                <ReviewItem key={review.id} review={review} targetName={nameOf(review.targetId)} />
              ))}
            </div>
          )}
        </section>
      </div>

      {adding && view.canWrite && targets.length > 0 && (
        <AddReviewModal
          direction={direction}
          targets={targets}
          initialTargetId={selected === 'all' ? targets[0].id : selected}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}
