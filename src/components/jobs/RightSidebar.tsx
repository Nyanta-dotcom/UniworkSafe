import clsx from 'clsx';
import { ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp, useStudent } from '../../context/AppContext';
import { GUIDES, type Guide } from '../../data/guides';

const DOT = { info: 'bg-slate-500', warning: 'bg-amber-500', danger: 'bg-red-600' };

export default function RightSidebar({ onOpenGuide }: { onOpenGuide: (guide: Guide) => void }) {
  const { navigate, startTour } = useApp();
  const { news: allNews } = useStudent();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const news = expanded ? allNews : allNews.slice(0, 3);

  const lookup = (event: FormEvent) => {
    event.preventDefault();
    if (query.trim()) navigate('scam', { type: 'scan', text: query.trim() });
  };

  const guideFor = (severity: string) => (severity === 'info' ? GUIDES[2] : GUIDES[0]);

  return (
    <aside className="space-y-2 md:col-span-2 lg:sticky lg:top-[72px] lg:col-span-1">
      <section className="card py-3">
        <h2 className="px-4 text-base font-semibold">Cảnh báo & Tin tức việc làm</h2>
        <ul className="mt-2">
          {news.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="flex w-full gap-2 px-4 py-1.5 text-left hover:bg-slate-100"
                onClick={() => onOpenGuide(guideFor(item.severity))}
              >
                <span aria-hidden="true" className={clsx('mt-1.5 h-2 w-2 shrink-0 rounded-full', DOT[item.severity])} />
                <span>
                  <span className="block text-[13px] font-semibold leading-snug">{item.title}</span>
                  <span className="block text-xs text-muted">{item.meta}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {allNews.length > 3 && (
          <button type="button" className="btn-ghost mx-2 mt-1" onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Thu gọn' : 'Xem thêm tin'}
          </button>
        )}
      </section>

      <section className="card p-4">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <ShieldCheck size={16} className="text-brand" />
          Tra cứu rủi ro nhanh
        </h2>
        <p className="mt-1 text-xs text-muted">Dán số điện thoại, đường dẫn fanpage hoặc từ khóa trong tin tuyển dụng.</p>
        <form onSubmit={lookup} className="mt-2 space-y-2">
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="0900 000 911"
            aria-label="Nội dung cần tra cứu"
          />
          <button type="submit" className="btn-outline w-full" disabled={!query.trim()}>
            Thẩm định ngay
          </button>
        </form>
      </section>

      <footer className="px-4 py-2 text-center text-xs text-muted">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
          <button type="button" className="hover:text-brand hover:underline" onClick={startTour}>
            Hướng dẫn sử dụng
          </button>
          <button type="button" className="hover:text-brand hover:underline" onClick={() => onOpenGuide(GUIDES[2])}>
            Quyền lợi sinh viên
          </button>
        </div>
        <p className="mt-2">UniWork Safe © 2026. Dữ liệu trong bản demo là hư cấu.</p>
      </footer>
    </aside>
  );
}
