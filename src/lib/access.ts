import type { Role, TabKey } from '../types';

/** Trang mỗi vai trò được phép mở, theo đúng thứ tự trên thanh điều hướng. */
export const ROLE_TABS: Record<Role, TabKey[]> = {
  student: ['jobs', 'scam', 'agreement', 'messages', 'schedule', 'reputation', 'profile'],
  recruiter: ['dashboard', 'myjobs', 'applicants', 'messages', 'agreement', 'reputation', 'profile'],
};

export const homeTab = (role: Role): TabKey => ROLE_TABS[role][0];

/** Trang không nằm trên thanh điều hướng nhưng cả hai vai trò đều mở được. */
const SHARED_TABS: TabKey[] = ['settings'];

export const canOpen = (role: Role, tab: TabKey): boolean => ROLE_TABS[role].includes(tab) || SHARED_TABS.includes(tab);

export const ROLE_LABEL: Record<Role, string> = { student: 'Sinh viên', recruiter: 'Nhà tuyển dụng' };
