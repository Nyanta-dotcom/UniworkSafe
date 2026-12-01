import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp, useSession } from '../../context/AppContext';
import { homeTab } from '../../lib/access';
import type { Role, TabKey } from '../../types';

interface Step {
  target: string;
  tab?: TabKey;
  title: string;
  text: string;
}

const MENU_STEP: Step = {
  target: 'menu',
  title: 'Menu và hướng dẫn',
  text: 'Xem lại hướng dẫn, điều hướng nhanh và khôi phục dữ liệu mẫu tại đây.',
};

const ACCOUNT_STEP: Step = {
  target: 'account',
  title: 'Tài khoản của bạn',
  text: 'Xem hồ sơ, mở Cài đặt (giao diện, riêng tư, nhắc nhở) hoặc đăng xuất.',
};

const STEPS: Record<Role, Step[]> = {
  student: [
    { target: 'tab-jobs', tab: 'jobs', title: 'Tìm việc và làm bài tình huống', text: 'Chọn một tin, trả lời tình huống trong khoảng một phút. Bạn không cần gửi CV.' },
    { target: 'tab-scam', tab: 'scam', title: 'Kiểm tra tin trước khi liên hệ', text: 'Dán nội dung, số điện thoại hoặc đường dẫn để xem mức rủi ro và cụm từ đáng ngờ.' },
    { target: 'tab-agreement', tab: 'agreement', title: 'Biên bản của bạn', text: 'Biên bản cơ sở gửi nằm ở đây. Đọc kỹ rồi mới bấm đồng ý, sau đó in để ký.' },
    { target: 'tab-messages', tab: 'messages', title: 'Nhắn tin sau khi ứng tuyển', text: 'Chỉ cơ sở bạn đã nộp bài mới nhắn được. Tin đòi cọc hay giấy tờ sẽ bị cảnh báo.' },
    { target: 'tab-schedule', tab: 'schedule', title: 'Giữ giờ làm trong mức an toàn', text: 'Đánh dấu giờ học, giờ rảnh và lịch thi. Lịch này được gửi kèm bài ứng tuyển.' },
    { target: 'tab-reputation', tab: 'reputation', title: 'Xem và gửi đánh giá', text: 'Đọc đánh giá về cơ sở trước khi nhận việc và xem cơ sở nhận xét về bạn.' },
    ACCOUNT_STEP,
    MENU_STEP,
  ],
  recruiter: [
    { target: 'tab-dashboard', tab: 'dashboard', title: 'Tổng quan', text: 'Việc cần làm hôm nay: bài chờ duyệt, biên bản chờ đồng ý và lịch thi sắp tới của sinh viên.' },
    { target: 'tab-myjobs', tab: 'myjobs', title: 'Đăng và đóng tin', text: 'Đặt một câu hỏi tình huống cho mỗi tin. Đóng tin khi đã đủ người.' },
    { target: 'tab-applicants', tab: 'applicants', title: 'Duyệt ứng viên', text: 'Xem câu trả lời, lịch rảnh, lịch thi rồi duyệt ca, từ chối hoặc mời ký.' },
    { target: 'tab-messages', tab: 'messages', title: 'Nhắn tin với ứng viên', text: 'Hẹn giờ phỏng vấn và trao đổi ca làm với sinh viên đã nộp bài.' },
    { target: 'tab-agreement', tab: 'agreement', title: 'Gửi biên bản', text: 'Soạn từ bài ứng tuyển và gửi cho sinh viên xác nhận.' },
    { target: 'tab-reputation', tab: 'reputation', title: 'Uy tín hai chiều', text: 'Xem đánh giá về cơ sở và đánh giá sinh viên đã làm việc với bạn.' },
    ACCOUNT_STEP,
    MENU_STEP,
  ],
};

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const CARD_WIDTH = 320;

function findTarget(name: string): Box | null {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`));
  const visible = elements.find((el) => el.getBoundingClientRect().width > 0);
  if (!visible) return null;
  visible.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const { top, left, width, height } = visible.getBoundingClientRect();
  return { top: top - 4, left: left - 4, width: width + 8, height: height + 8 };
}

export default function GuidedTour() {
  const { navigate, endTour } = useApp();
  const { role } = useSession();
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  const steps = STEPS[role];
  const step = steps[index];
  const last = index === steps.length - 1;

  const finish = useCallback(() => {
    navigate(homeTab(role));
    endTour();
  }, [navigate, endTour, role]);

  useEffect(() => {
    if (step.tab) navigate(step.tab);
    nextButton.current?.focus();
  }, [step, navigate]);

  useLayoutEffect(() => {
    const update = () => setBox(findTarget(step.target));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [finish]);

  const cardWidth = Math.min(CARD_WIDTH, window.innerWidth - 24);
  const cardStyle = box
    ? {
        width: cardWidth,
        top: box.top + box.height + 12,
        left: Math.max(12, Math.min(box.left + box.width / 2 - cardWidth / 2, window.innerWidth - cardWidth - 12)),
      }
    : { width: cardWidth, top: 80, left: Math.max(12, (window.innerWidth - cardWidth) / 2) };

  return createPortal(
    <div className="no-print fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {box ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-lg border-2 border-brand transition-all duration-200"
          style={{ ...box, boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.5)' }}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-black/50" />
      )}

      <div className="card fixed p-4" style={cardStyle}>
        <h2 id="tour-title" className="text-base font-semibold">
          {step.title}
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-700">{step.text}</p>

        <div className="mt-3 flex gap-1" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s.target} className={`h-1 flex-1 rounded-sm ${i <= index ? 'bg-brand' : 'bg-slate-200'}`} />
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs text-muted">
            Bước {index + 1}/{steps.length}
          </span>
          <div className="flex gap-1">
            {index === 0 ? (
              <button type="button" className="btn-ghost" onClick={finish}>
                Bỏ qua
              </button>
            ) : (
              <button type="button" className="btn-ghost" onClick={() => setIndex(index - 1)}>
                Quay lại
              </button>
            )}
            <button
              ref={nextButton}
              type="button"
              className="btn-primary"
              onClick={() => (last ? finish() : setIndex(index + 1))}
            >
              {last ? 'Hoàn tất' : 'Tiếp theo'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
