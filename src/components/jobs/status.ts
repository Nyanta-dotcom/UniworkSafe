import type { ApplicationStatus } from '../../types';

export const STATUS_META: Record<ApplicationStatus, { label: string; chip: string }> = {
  pending: { label: 'Chờ duyệt', chip: 'chip-neutral' },
  approved: { label: 'Đã duyệt ca', chip: 'chip-safe' },
  rejected: { label: 'Chưa phù hợp', chip: 'chip-danger' },
  invited: { label: 'Mời ký thỏa thuận', chip: 'chip-warn' },
};
