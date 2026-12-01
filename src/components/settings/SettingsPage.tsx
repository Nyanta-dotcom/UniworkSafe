import clsx from 'clsx';
import { Bell, Eye, GraduationCap, Lock, Megaphone, Shield, UserRound, Wallet, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { useApp, useSession } from '../../context/AppContext';
import { ROLE_LABEL } from '../../lib/access';
import { ERROR_MESSAGES } from '../../lib/errors';
import { initials, todayInputValue } from '../../lib/format';
import {
  AUTO_LOGOUT_OPTIONS,
  EXAM_LOOKAHEAD_OPTIONS,
  EXAM_REMINDER_OPTIONS,
  WEEKLY_LIMIT_OPTIONS,
} from '../../server/settings';
import type { Role, UserSettings } from '../../types';
import CategoryPicker from '../jobs/CategoryPicker';
import Avatar from '../ui/Avatar';
import PaymentSection from './PaymentSection';
import ChangePasswordModal from './ChangePasswordModal';
import { Choice, SettingRow, SettingsCard, Toggle } from './controls';
import JobDefaultsForm from './JobDefaultsForm';

type SectionKey = 'payment' | 'account' | 'security' | 'display' | 'privacy' | 'study' | 'hiring' | 'reminders';

const SECTIONS: Record<SectionKey, { label: string; icon: LucideIcon }> = {
  account: { label: 'Tùy chọn tài khoản', icon: UserRound },
  security: { label: 'Đăng nhập và bảo mật', icon: Lock },
  display: { label: 'Hiển thị', icon: Eye },
  privacy: { label: 'Quyền riêng tư dữ liệu', icon: Shield },
  study: { label: 'An toàn học tập', icon: GraduationCap },
  hiring: { label: 'Tin tuyển dụng', icon: Megaphone },
  reminders: { label: 'Nhắc nhở', icon: Bell },
  payment: { label: 'Thanh toán', icon: Wallet },
};

const ROLE_SECTIONS: Record<Role, SectionKey[]> = {
  student: ['account', 'security', 'display', 'privacy', 'study', 'reminders', 'payment'],
  recruiter: ['account', 'security', 'display', 'hiring', 'reminders', 'payment'],
};

const minutesLabel = (m: number) => (m === 0 ? 'Không tự đăng xuất' : `Sau ${m} phút`);
const daysLabel = (d: number) => (d === 0 ? 'Tắt' : `Trước ${d} ngày`);

export default function SettingsPage() {
  const { run, notify, navigate, logout, startTour } = useApp();
  const session = useSession();
  const { settings, role } = session;
  const sections = ROLE_SECTIONS[role];
  const [section, setSection] = useState<SectionKey>('account');
  const [changingPassword, setChangingPassword] = useState(false);

  const displayName = session.role === 'student' ? session.me.fullName : session.me.name;

  const save = async (patch: Partial<UserSettings>) => {
    const result = await run('updateSettings', patch);
    notify(result.ok ? 'Đã lưu cài đặt.' : ERROR_MESSAGES[result.error], result.ok ? 'success' : 'error');
  };

  // Tải bản sao dữ liệu tài khoản này đang thấy (không gồm mật khẩu).
  const exportData = () => {
    const blob = new Blob([JSON.stringify(session, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `uniworksafe-du-lieu-${todayInputValue()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Đã tải về dữ liệu của bạn.');
  };

  return (
    <div className="grid items-start gap-5 md:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="card overflow-hidden md:sticky md:top-[72px]">
        <div className="flex items-center gap-3 px-5 py-4">
          <Avatar text={session.role === 'student' ? initials(displayName) : session.me.logoText} size={40} square={role === 'recruiter'} />
          <h1 className="text-2xl font-semibold">Cài đặt</h1>
        </div>
        <nav aria-label="Mục cài đặt" className="flex overflow-x-auto border-t border-line md:block md:border-t-0">
          {sections.map((key) => {
            const { label, icon: Icon } = SECTIONS[key];
            const active = section === key;
            return (
              <button
                key={key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setSection(key)}
                className={clsx(
                  'flex shrink-0 items-center gap-3 whitespace-nowrap border-b-2 px-5 py-3 text-sm font-semibold md:w-full md:border-b-0 md:border-l-4',
                  active ? 'border-brand text-link' : 'border-transparent text-slate-700 hover:bg-slate-50',
                )}
              >
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 space-y-4">
        {section === 'account' && (
          <>
            <SettingsCard title="Thông tin tài khoản">
              <SettingRow label={role === 'student' ? 'Hồ sơ sinh viên' : 'Hồ sơ cơ sở'} value={displayName} onClick={() => navigate('profile')} />
              <SettingRow label="Loại tài khoản" description="Muốn dùng phía còn lại, hãy đăng ký tài khoản riêng.">
                <span className="chip-neutral">{ROLE_LABEL[role]}</span>
              </SettingRow>
              <SettingRow label="Địa chỉ email" description="Dùng để đăng nhập.">
                <span className="break-all text-sm text-muted">{session.email}</span>
              </SettingRow>
            </SettingsCard>
            <SettingsCard title="Dữ liệu của bạn">
              <SettingRow
                label="Tải về dữ liệu của bạn"
                description="Tệp JSON gồm hồ sơ, bài nộp, biên bản, đánh giá và cài đặt mà tài khoản này xem được."
                onClick={exportData}
              />
            </SettingsCard>
          </>
        )}

        {section === 'payment' && <PaymentSection />}

        {section === 'security' && (
          <SettingsCard title="Quyền truy cập vào tài khoản">
            <SettingRow label="Đổi mật khẩu" onClick={() => setChangingPassword(true)} />
            <SettingRow
              label="Tự đăng xuất khi không hoạt động"
              description="Nên bật khi dùng máy tính chung ở thư viện hoặc phòng máy."
            >
              <Choice
                label="Tự đăng xuất"
                value={settings.autoLogoutMinutes}
                options={AUTO_LOGOUT_OPTIONS.map((m) => ({ value: m, label: minutesLabel(m) }))}
                onChange={(m) => void save({ autoLogoutMinutes: m })}
              />
            </SettingRow>
            <SettingRow label="Đăng xuất khỏi thiết bị này" onClick={() => void logout()} />
          </SettingsCard>
        )}

        {section === 'display' && (
          <SettingsCard title="Hiển thị">
            <SettingRow label="Giao diện" description="Theo hệ thống sẽ tự đổi sáng hoặc tối theo cài đặt của máy.">
              <Choice
                label="Giao diện"
                value={settings.theme}
                options={[
                  { value: 'system', label: 'Theo hệ thống' },
                  { value: 'light', label: 'Sáng' },
                  { value: 'dark', label: 'Tối' },
                ]}
                onChange={(theme) => void save({ theme })}
              />
            </SettingRow>
            <SettingRow label="Giảm chuyển động" description="Tắt hiệu ứng trượt và chuyển cảnh.">
              <Toggle label="Giảm chuyển động" checked={settings.reduceMotion} onChange={(v) => void save({ reduceMotion: v })} />
            </SettingRow>
            <SettingRow label="Xem lại hướng dẫn sử dụng" onClick={startTour} />
          </SettingsCard>
        )}

        {section === 'privacy' && role === 'student' && (
          <SettingsCard title="Người khác thấy gì về bạn" description="Áp dụng cho các cơ sở bạn ứng tuyển.">
            <SettingRow
              label="Gửi kèm lịch rảnh và lịch thi khi ứng tuyển"
              description="Giá trị mặc định của ô chọn trong form ứng tuyển. Bạn vẫn đổi được từng lần."
            >
              <Toggle
                label="Gửi kèm lịch mặc định"
                checked={settings.shareScheduleByDefault}
                onChange={(v) => void save({ shareScheduleByDefault: v })}
              />
            </SettingRow>
            <SettingRow
              label="Cơ sở thấy số điện thoại và MSSV khi nào"
              description="Nếu chọn sau khi đồng ý, biên bản cơ sở gửi sẽ để trống hai mục này cho tới khi bạn đồng ý."
            >
              <Choice
                label="Thời điểm hiện liên hệ"
                value={settings.contactReveal}
                options={[
                  { value: 'approved', label: 'Khi được duyệt ca hoặc mời ký' },
                  { value: 'accepted', label: 'Chỉ sau khi tôi đồng ý biên bản' },
                ]}
                onChange={(contactReveal) => void save({ contactReveal })}
              />
            </SettingRow>
            <SettingRow
              label="Ẩn tên khi đánh giá cơ sở"
              description='Đánh giá mới hiện là "Sinh viên ẩn danh". Huy hiệu email trường vẫn giữ để chống đánh giá giả.'
            >
              <Toggle label="Ẩn tên khi đánh giá" checked={settings.reviewAnonymous} onChange={(v) => void save({ reviewAnonymous: v })} />
            </SettingRow>
          </SettingsCard>
        )}

        {section === 'study' && role === 'student' && (
          <SettingsCard title="An toàn học tập">
            <SettingRow label="Loại việc quan tâm" description="Bảng tin chỉ hiện đúng tệp. Không chọn gì nghĩa là xem tất cả.">
              <div className="max-w-[420px]">
                <CategoryPicker value={settings.jobInterests} onChange={(jobInterests) => void save({ jobInterests })} />
              </div>
            </SettingRow>
            <SettingRow
              label="Giới hạn giờ làm mỗi tuần"
              description="Thanh giờ an toàn và Lịch an toàn báo đỏ khi vượt mức này. Tối đa 20 giờ."
            >
              <Choice
                label="Giới hạn giờ làm"
                value={settings.weeklyLimit}
                options={WEEKLY_LIMIT_OPTIONS.map((h) => ({ value: h, label: `${h} giờ/tuần` }))}
                onChange={(weeklyLimit) => void save({ weeklyLimit })}
              />
            </SettingRow>
            <SettingRow
              label="Mức nhạy khi thẩm định tin"
              description="Nghiêm ngặt: cảnh báo từ 10%, nguy hiểm trên 40%. Tiêu chuẩn: 20% và 60%."
            >
              <Choice
                label="Mức nhạy thẩm định"
                value={settings.scamSensitivity}
                options={[
                  { value: 'standard', label: 'Tiêu chuẩn' },
                  { value: 'strict', label: 'Nghiêm ngặt' },
                ]}
                onChange={(scamSensitivity) => void save({ scamSensitivity })}
              />
            </SettingRow>
          </SettingsCard>
        )}

        {section === 'hiring' && role === 'recruiter' && (
          <SettingsCard title="Giá trị mặc định khi đăng tin" description="Điền sẵn vào form đăng tin; sửa được từng tin.">
            <JobDefaultsForm />
          </SettingsCard>
        )}

        {section === 'reminders' && (
          <SettingsCard title="Tin nhắn">
            <SettingRow label="Báo khi có tin nhắn mới">
              <Toggle label="Báo tin nhắn mới" checked={settings.notifyMessages} onChange={(v) => void save({ notifyMessages: v })} />
            </SettingRow>
          </SettingsCard>
        )}

        {section === 'reminders' &&
          (role === 'student' ? (
            <SettingsCard title="Nhắc nhở trên trang Việc làm">
              <SettingRow label="Biên bản đang chờ bạn đồng ý">
                <Toggle label="Nhắc biên bản chờ" checked={settings.remindAgreements} onChange={(v) => void save({ remindAgreements: v })} />
              </SettingRow>
              <SettingRow label="Lịch thi sắp tới" description="Hiện nhắc khi một môn thi còn trong khoảng này.">
                <Choice
                  label="Nhắc lịch thi"
                  value={settings.examReminderDays}
                  options={EXAM_REMINDER_OPTIONS.map((d) => ({ value: d, label: daysLabel(d) }))}
                  onChange={(examReminderDays) => void save({ examReminderDays })}
                />
              </SettingRow>
            </SettingsCard>
          ) : (
            <SettingsCard title="Nhắc nhở">
              <SettingRow
                label="Lịch thi của sinh viên trên Tổng quan"
                description="Hiện lịch thi của sinh viên đã duyệt hoặc mời ký trong khoảng này."
              >
                <Choice
                  label="Khoảng nhắc lịch thi"
                  value={settings.examLookaheadDays}
                  options={EXAM_LOOKAHEAD_OPTIONS.map((d) => ({ value: d, label: `${d} ngày tới` }))}
                  onChange={(examLookaheadDays) => void save({ examLookaheadDays })}
                />
              </SettingRow>
            </SettingsCard>
          ))}
      </div>

      {changingPassword && <ChangePasswordModal onClose={() => setChangingPassword(false)} />}
    </div>
  );
}
