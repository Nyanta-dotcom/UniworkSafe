import type { Role, TabKey } from '../types';

/** Trang mỗi vai trò được phép mở, theo đúng thứ tự trên thanh điều hướng. */
export const ROLE_TABS: Record<Role, TabKey[]> = {
  student: ['jobs', 'scam', 'agreement', 'schedule', 'reputation', 'profile'],
  recruiter: ['dashboard', 'myjobs', 'applicants', 'agreement', 'reputation', 'profile'],
};

export const homeTab = (role: Role): TabKey => ROLE_TABS[role][0];

export const ROLE_LABEL: Record<Role, string> = { student: 'Sinh viên', recruiter: 'Nhà tuyển dụng' };
