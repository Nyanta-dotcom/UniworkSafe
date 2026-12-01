import type { CellState, DayAvailability, DayKey, Shift, Timetable } from '../types';

export const WEEKS_PER_MONTH = 4.3;
export const WEEKLY_LIMIT = 20;
export const FIRST_HOUR = 6;
export const NIGHT_LOCK_HOUR = 22;
export const HOUR_COUNT = 18;

/**
 * Lương tối thiểu theo giờ dùng để kiểm tra tin đăng và thỏa thuận.
 * 22.700đ/giờ = Vùng II theo Nghị định 293/2025/NĐ-CP (áp dụng năm 2026).
 * Cần cập nhật theo Nghị định 399/2026/NĐ-CP khi có hiệu lực từ 01/01/2027.
 */
export const MIN_HOURLY_WAGE = 22700;

/** Trích các mốc giờ "HH:mm" hoặc "HHhmm" trong văn bản tự do, trả về số phút. */
export function timesInText(text: string): number[] {
  return Array.from(text.matchAll(/\b([01]?\d|2[0-4])\s*[:h]\s*([0-5]\d)?\b/gi), (m) => Number(m[1]) * 60 + Number(m[2] ?? 0));
}

export const DAYS: { key: DayKey; short: string; label: string }[] = [
  { key: 'mon', short: 'T2', label: 'Thứ Hai' },
  { key: 'tue', short: 'T3', label: 'Thứ Ba' },
  { key: 'wed', short: 'T4', label: 'Thứ Tư' },
  { key: 'thu', short: 'T5', label: 'Thứ Năm' },
  { key: 'fri', short: 'T6', label: 'Thứ Sáu' },
  { key: 'sat', short: 'T7', label: 'Thứ Bảy' },
  { key: 'sun', short: 'CN', label: 'Chủ nhật' },
];

export type RiskLevel = 'safe' | 'warning' | 'danger';

export const monthlyIncome = (wage: number, hoursPerWeek: number): number =>
  Math.round(wage * hoursPerWeek * WEEKS_PER_MONTH);

export function gpaRisk(hoursPerWeek: number): RiskLevel {
  if (hoursPerWeek < 15) return 'safe';
  return hoursPerWeek <= WEEKLY_LIMIT ? 'warning' : 'danger';
}

export const retakeCost = (tuitionPerCredit: number, credits = 3): number => tuitionPerCredit * credits;

/** Khuyến nghị số giờ làm tối đa; 0 nghĩa là không nên đi làm trong học kỳ này. */
export const recommendedHours = (credits: number): number =>
  Math.floor(Math.max(0, Math.min(WEEKLY_LIMIT, 60 - credits * 2.75)));

export const netAfterFailure = (income: number, cost: number): number => income - cost;

export const isNightHour = (hourIndex: number): boolean => FIRST_HOUR + hourIndex >= NIGHT_LOCK_HOUR;

export const hourLabel = (hour: number): string => `${String(hour).padStart(2, '0')}:00`;

export function nextCellState(current: CellState): CellState {
  if (current === 'empty') return 'study';
  return current === 'study' ? 'available' : 'empty';
}

export function countCells(timetable: Timetable, state: CellState): number {
  return DAYS.reduce(
    (total, day) => total + timetable[day.key].filter((cell, i) => cell === state && !isNightHour(i)).length,
    0,
  );
}

/** Gộp các ô rảnh liên tiếp thành khung giờ, ví dụ "14:00 - 17:00". */
export function freeRanges(cells: CellState[]): string[] {
  const ranges: string[] = [];
  let start: number | null = null;
  for (let i = 0; i <= cells.length; i += 1) {
    const free = i < cells.length && cells[i] === 'available' && !isNightHour(i);
    if (free && start === null) start = i;
    if (!free && start !== null) {
      ranges.push(`${hourLabel(FIRST_HOUR + start)} - ${hourLabel(FIRST_HOUR + i)}`);
      start = null;
    }
  }
  return ranges;
}

export const dayShort = (key: DayKey): string => DAYS.find((d) => d.key === key)?.short ?? key;

/** Lịch rảnh rút gọn theo ngày, chỉ giữ ngày có khung rảnh. */
export function availabilitySnapshot(timetable: Timetable): DayAvailability[] {
  return DAYS.map((d) => ({ day: d.key, ranges: freeRanges(timetable[d.key]) })).filter((d) => d.ranges.length > 0);
}

const toMinutes = (time: string): number => {
  const [h, m] = time.trim().split(':').map(Number);
  return h * 60 + (m || 0);
};

const rangeBounds = (range: string): [number, number] => {
  const [start, end] = range.split('-');
  return [toMinutes(start), toMinutes(end)];
};

export function availableHoursOf(availability: DayAvailability[]): number {
  return availability.reduce(
    (total, d) => total + d.ranges.reduce((sum, r) => {
      const [a, b] = rangeBounds(r);
      return sum + (b - a) / 60;
    }, 0),
    0,
  );
}

/** Các ngày mà một khung rảnh bao trọn ca làm. */
export function daysFittingShift(shift: Pick<Shift, 'start' | 'end'>, availability: DayAvailability[]): DayKey[] {
  const start = toMinutes(shift.start);
  const end = toMinutes(shift.end);
  return availability
    .filter((d) =>
      d.ranges.some((r) => {
        const [a, b] = rangeBounds(r);
        return a <= start && b >= end;
      }),
    )
    .map((d) => d.day);
}

/** Số ngày tối thiểu sinh viên phải báo trước để đổi ca thi (Điều 4 thỏa thuận). */
export const EXAM_NOTICE_DAYS = 5;
/** Khoảng thời gian chủ quán cần lưu ý khi xếp ca. */
export const EXAM_LOOKAHEAD_DAYS = 14;
