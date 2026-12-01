import { useState } from 'react';
import { useApp, useSession } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import type { Ratings, ReviewDirection } from '../../types';
import Field from '../ui/Field';
import Modal from '../ui/Modal';
import StarRating from '../ui/StarRating';
import { CRITERIA } from './criteria';

interface Props {
  direction: ReviewDirection;
  targets: { id: string; name: string }[];
  initialTargetId: string;
  onClose: () => void;
}

export default function AddReviewModal({ direction, targets, initialTargetId, onClose }: Props) {
  const { run, notify } = useApp();
  const { settings } = useSession();
  const anonymous = direction === 'student_to_employer' && settings.reviewAnonymous;
  const [targetId, setTargetId] = useState(initialTargetId);
  const [ratings, setRatings] = useState<Ratings>({});
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    const result = await run('addReview', { direction, targetId, ratings, comment });
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      return;
    }
    notify('Đã gửi đánh giá.');
    onClose();
  };

  return (
    <Modal
      title={direction === 'student_to_employer' ? 'Đánh giá cơ sở' : 'Đánh giá sinh viên'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-neutral" onClick={onClose}>
            Hủy
          </button>
          <button type="button" className="btn-primary" onClick={() => void submit()}>
            Gửi đánh giá
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label={direction === 'student_to_employer' ? 'Cơ sở được đánh giá' : 'Sinh viên được đánh giá'}>
          {(props) => (
            <select {...props} className="input" value={targetId} onChange={(e) => setTargetId(e.target.value)}>
              {targets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        {CRITERIA[direction].map((criterion) => (
          <div key={criterion.key} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">{criterion.label}</span>
            <StarRating
              label={criterion.label}
              value={ratings[criterion.key] ?? 0}
              onChange={(value) => setRatings((r) => ({ ...r, [criterion.key]: value }))}
            />
          </div>
        ))}
        {anonymous && (
          <p className="text-xs text-muted">Đánh giá sẽ hiện tên "Sinh viên ẩn danh" (đổi trong Cài đặt).</p>
        )}
        <Field label="Nhận xét" error={error} hint="Tối thiểu 10 ký tự, nêu sự việc cụ thể.">
          {(props) => <textarea {...props} rows={3} className="input" value={comment} onChange={(e) => setComment(e.target.value)} />}
        </Field>
      </div>
    </Modal>
  );
}
