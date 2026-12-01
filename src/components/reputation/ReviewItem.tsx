import { BadgeCheck } from 'lucide-react';
import { reviewAverage } from '../../server/snapshot';
import { formatDate, formatScore, initials } from '../../lib/format';
import type { Review } from '../../types';
import Avatar from '../ui/Avatar';
import StarRating from '../ui/StarRating';
import { CRITERIA } from './criteria';

export default function ReviewItem({ review, targetName }: { review: Review; targetName?: string }) {
  const fromStudent = review.direction === 'student_to_employer';
  return (
    <article className="flex gap-3 py-3">
      <Avatar text={initials(review.authorName)} size={40} square={!fromStudent} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <span className="font-semibold">{review.authorName}</span>
          {review.authorVerifiedEdu && (
            <span className="chip-safe">
              <BadgeCheck size={12} /> Đã xác thực @edu.vn
            </span>
          )}
        </p>
        <p className="text-xs text-muted">
          {targetName ? `Đánh giá ${targetName}, ` : ''}ngày {formatDate(review.createdAt)}
        </p>
        <p className="mt-1 flex items-center gap-2 text-[13px] font-semibold">
          <StarRating value={reviewAverage(review)} label="Điểm đánh giá" />
          {formatScore(reviewAverage(review))}
        </p>
        <p className="mt-1 text-sm leading-6">{review.comment}</p>
        <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
          {CRITERIA[review.direction].map((c) => (
            <span key={c.key}>
              {c.label}: {review.ratings[c.key] ?? '-'}/5
            </span>
          ))}
        </p>
      </div>
    </article>
  );
}
