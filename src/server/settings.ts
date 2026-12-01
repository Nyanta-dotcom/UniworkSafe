import { MIN_HOURLY_WAGE, WEEKLY_LIMIT } from '../lib/calc';
import { isCategory } from '../lib/categories';
import type { Account, Database, ErrorCode, UserSettings } from '../types';

export const AUTO_LOGOUT_OPTIONS = [0, 15, 30, 60];
export const WEEKLY_LIMIT_OPTIONS = [8, 10, 12, 15, 20];
export const EXAM_REMINDER_OPTIONS = [0, 3, 5, 7, 14];
export const EXAM_LOOKAHEAD_OPTIONS = [7, 14, 21];
export const MICROTASK_MAX = 500;
export const ANONYMOUS_AUTHOR = 'Sinh viên ẩn danh';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  reduceMotion: false,
  autoLogoutMinutes: 0,
  weeklyLimit: WEEKLY_LIMIT,
  shareScheduleByDefault: true,
  contactReveal: 'approved',
  reviewAnonymous: false,
  scamSensitivity: 'standard',
  remindAgreements: true,
  examReminderDays: 5,
  examLookaheadDays: 14,
  jobInterests: [],
  notifyMessages: true,
  jobDefaults: {
    wageMin: 24000,
    wageMax: 27000,
    zeroDeposit: true,
    examFlexible: true,
    microTask: '',
  },
};

export function settingsOf(db: Database, account: Account | undefined): UserSettings {
  const saved = account ? db.settings[account.id] : undefined;
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    jobDefaults: { ...DEFAULT_SETTINGS.jobDefaults, ...saved?.jobDefaults },
  };
}

/** Cài đặt của sinh viên sở hữu hồ sơ này (dùng khi lọc dữ liệu cho nhà tuyển dụng). */
export const settingsOfProfile = (db: Database, profileId: string): UserSettings =>
  settingsOf(
    db,
    db.accounts.find((a) => a.profileId === profileId),
  );

const oneOf = <T,>(value: T, options: readonly T[]) => options.includes(value);

/** Trả về mã lỗi đầu tiên, hoặc null nếu bộ cài đặt hợp lệ. */
export function validateSettings(next: UserSettings): ErrorCode | null {
  const { jobDefaults } = next;
  const valid =
    oneOf(next.theme, ['system', 'light', 'dark'] as const) &&
    typeof next.reduceMotion === 'boolean' &&
    oneOf(next.autoLogoutMinutes, AUTO_LOGOUT_OPTIONS) &&
    oneOf(next.weeklyLimit, WEEKLY_LIMIT_OPTIONS) &&
    typeof next.shareScheduleByDefault === 'boolean' &&
    oneOf(next.contactReveal, ['approved', 'accepted'] as const) &&
    typeof next.reviewAnonymous === 'boolean' &&
    oneOf(next.scamSensitivity, ['standard', 'strict'] as const) &&
    typeof next.remindAgreements === 'boolean' &&
    oneOf(next.examReminderDays, EXAM_REMINDER_OPTIONS) &&
    oneOf(next.examLookaheadDays, EXAM_LOOKAHEAD_OPTIONS) &&
    typeof jobDefaults.zeroDeposit === 'boolean' &&
    typeof jobDefaults.examFlexible === 'boolean' &&
    jobDefaults.microTask.length <= MICROTASK_MAX &&
    typeof next.notifyMessages === 'boolean' &&
    Array.isArray(next.jobInterests) &&
    next.jobInterests.every(isCategory);
  if (!valid) return 'INVALID_SETTING';
  if (!(jobDefaults.wageMin > 0) || jobDefaults.wageMin > jobDefaults.wageMax) return 'INVALID_WAGE';
  if (jobDefaults.wageMin < MIN_HOURLY_WAGE) return 'BELOW_MIN_WAGE';
  return null;
}
