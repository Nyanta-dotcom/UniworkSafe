import type { CriterionKey, ReviewDirection } from '../../types';

export const CRITERIA: Record<ReviewDirection, { key: CriterionKey; label: string }[]> = {
  student_to_employer: [
    { key: 'onTimePay', label: 'Trả lương đúng hạn' },
    { key: 'examRespect', label: 'Tôn trọng lịch thi' },
    { key: 'fairPenalty', label: 'Xử lý vi phạm công bằng' },
  ],
  employer_to_student: [
    { key: 'punctuality', label: 'Đúng giờ' },
    { key: 'shiftCompletion', label: 'Hoàn thành ca' },
    { key: 'advanceNotice', label: 'Báo trước khi nghỉ' },
  ],
};
