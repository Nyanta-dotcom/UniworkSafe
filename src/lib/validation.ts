import type { AgreementDraft, ErrorCode } from '../types';
import { MIN_HOURLY_WAGE, NIGHT_LOCK_HOUR, WEEKLY_LIMIT, timesInText } from './calc';

export const normalizePhone = (value: string): string => value.replace(/[\s.\-()]/g, '');

export const isValidVNPhone = (value: string): boolean => /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(normalizePhone(value));

export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isEduEmail = (value: string): boolean => isValidEmail(value) && /\.edu\.vn$/i.test(value.trim());

/** Kiểm tra một biên bản trước khi lưu hoặc in. Trả về mã lỗi đầu tiên, hoặc null nếu hợp lệ. */
export function validateAgreement(draft: AgreementDraft): ErrorCode | null {
  if (!draft.employerName.trim() || !draft.studentName.trim() || !draft.position.trim()) return 'MISSING_PARTY';
  if (!(draft.hoursPerWeek >= 1) || draft.hoursPerWeek > WEEKLY_LIMIT) return 'HOURS_OVER_LIMIT';
  if (!(draft.wage > 0)) return 'INVALID_WAGE';
  if (draft.wage < MIN_HOURLY_WAGE) return 'BELOW_MIN_WAGE';
  if (timesInText(draft.shiftText).some((minutes) => minutes > NIGHT_LOCK_HOUR * 60)) return 'SHIFT_AFTER_22';
  return null;
}
