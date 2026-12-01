import {
  BadgeCheck,
  Briefcase,
  CalendarClock,
  FileSignature,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ROLE_TABS } from '../../lib/access';
import type { Role, TabKey } from '../../types';

interface TabMeta {
  label: string;
  icon: LucideIcon;
}

const META: Record<TabKey, TabMeta> = {
  dashboard: { label: 'Tổng quan', icon: LayoutDashboard },
  jobs: { label: 'Cơ hội việc làm', icon: Briefcase },
  myjobs: { label: 'Tin của tôi', icon: Megaphone },
  applicants: { label: 'Ứng viên', icon: Users },
  scam: { label: 'Thẩm định tin', icon: ShieldCheck },
  agreement: { label: 'Thỏa thuận A4', icon: FileSignature },
  schedule: { label: 'Lịch an toàn', icon: CalendarClock },
  reputation: { label: 'Hồ sơ tín nhiệm', icon: BadgeCheck },
  messages: { label: 'Nhắn tin', icon: MessageSquare },
  profile: { label: 'Hồ sơ', icon: UserRound },
  settings: { label: 'Cài đặt', icon: Settings },
};

export const tabsFor = (role: Role): (TabMeta & { key: TabKey })[] =>
  ROLE_TABS[role].map((key) => ({
    key,
    ...META[key],
    label: role === 'recruiter' && key === 'profile' ? 'Hồ sơ cơ sở' : META[key].label,
  }));
