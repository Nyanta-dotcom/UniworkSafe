import { useApp, useSession } from '../../context/AppContext';
import CategoryPicker from '../jobs/CategoryPicker';
import Modal from '../ui/Modal';

const STEPS = {
  student: [
    { title: 'Thẩm định tin', text: 'Dán nội dung tuyển dụng để biết dấu hiệu rủi ro trước khi liên hệ.' },
    { title: 'Ứng tuyển và đồng ý thỏa thuận', text: 'Trả lời một tình huống ngắn; đọc kỹ biên bản cơ sở gửi rồi mới đồng ý.' },
    { title: 'Cân đối lịch học', text: 'Giữ giờ làm trong mức an toàn và không nhận ca sau 22:00.' },
  ],
  recruiter: [
    { title: 'Đăng tin kèm tình huống', text: 'Một câu hỏi thật trong ca làm giúp lọc ứng viên nghiêm túc.' },
    { title: 'Xem ứng viên và lịch rảnh', text: 'Biết ca mong muốn có xếp được không và khi nào sinh viên thi.' },
    { title: 'Gửi biên bản một trang', text: 'Sinh viên xác nhận trên tài khoản của họ, hai bên in và ký.' },
  ],
};

export default function Onboarding() {
  const { finishOnboarding, run } = useApp();
  const session = useSession();
  const name = session.role === 'student' ? session.me.fullName : session.me.name;

  return (
    <Modal
      title={`Chào mừng ${name}`}
      onClose={() => finishOnboarding(false)}
      footer={
        <>
          <button type="button" className="btn-neutral" onClick={() => finishOnboarding(false)}>
            Bỏ qua hướng dẫn
          </button>
          <button type="button" className="btn-primary" onClick={() => finishOnboarding(true)}>
            Bắt đầu hướng dẫn
          </button>
        </>
      }
    >
      <p className="text-sm text-slate-700">
        {session.role === 'student'
          ? 'Mỗi công việc làm thêm nên đi qua ba bước, theo đúng thứ tự này:'
          : 'Tuyển một sinh viên trên UniWork Safe gồm ba bước:'}
      </p>
      <ol className="mt-3">
        {STEPS[session.role].map((step, index, list) => (
          <li key={step.title} className="relative flex gap-3 pb-4 last:pb-0">
            {index < list.length - 1 && (
              <span aria-hidden="true" className="absolute left-[13px] top-7 h-[calc(100%-28px)] w-px bg-brand" />
            )}
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand text-[13px] font-semibold text-link">
              {index + 1}
            </span>
            <div>
              <h3 className="text-sm font-semibold leading-7">{step.title}</h3>
              <p className="text-[13px] text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      {session.role === 'student' && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="mb-2 text-sm font-semibold">Bạn muốn tìm loại việc nào? (có thể bỏ qua)</p>
          <CategoryPicker value={session.settings.jobInterests} onChange={(jobInterests) => void run('updateSettings', { jobInterests })} />
        </div>
      )}
    </Modal>
  );
}
