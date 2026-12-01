import type { Guide } from '../../data/guides';
import Modal from '../ui/Modal';

export default function GuideReaderModal({ guide, onClose }: { guide: Guide; onClose: () => void }) {
  return (
    <Modal
      title={guide.title}
      onClose={onClose}
      footer={
        <button type="button" className="btn-primary" onClick={onClose}>
          Đã đọc xong
        </button>
      }
    >
      <p className="mb-4 text-sm text-muted">{guide.summary}</p>
      <div className="max-w-[65ch] space-y-4">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h3 className="text-sm font-semibold">{section.heading}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-700">{section.body}</p>
          </section>
        ))}
      </div>
    </Modal>
  );
}
