import clsx from 'clsx';
import { ChevronRight } from 'lucide-react';
import { useId, type ReactNode } from 'react';

export function SettingsCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="card">
      <header className="px-6 pb-1 pt-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-[13px] text-muted">{description}</p>}
      </header>
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}

interface RowProps {
  label: string;
  description?: string;
  children?: ReactNode;
  /** Dòng bấm được (mở hộp thoại hoặc trang khác), hiện mũi tên như LinkedIn. */
  onClick?: () => void;
  value?: string;
}

export function SettingRow({ label, description, children, onClick, value }: RowProps) {
  const labelId = useId();
  const text = (
    <span className="min-w-0 flex-1">
      <span id={labelId} className="block text-sm text-slate-900">
        {label}
      </span>
      {description && <span className="mt-0.5 block text-xs leading-5 text-muted">{description}</span>}
    </span>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="flex w-full items-center gap-4 px-6 py-3.5 text-left hover:bg-slate-50">
        {text}
        {value && <span className="max-w-[45%] truncate text-sm text-muted">{value}</span>}
        <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-3.5">
      {text}
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 text-sm text-muted"
    >
      <span className="w-7 text-right">{checked ? 'Bật' : 'Tắt'}</span>
      <span
        className={clsx(
          'relative inline-block h-6 w-10 rounded-full border transition-colors',
          checked ? 'border-brand bg-brand' : 'border-slate-400 bg-slate-200',
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white transition-transform',
            checked ? 'translate-x-[18px]' : 'translate-x-0.5',
          )}
        />
      </span>
    </button>
  );
}

export function Choice<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      className="input !w-auto min-w-[180px] py-1.5"
      value={String(value)}
      onChange={(e) => {
        const picked = options.find((o) => String(o.value) === e.target.value);
        if (picked) onChange(picked.value);
      }}
    >
      {options.map((option) => (
        <option key={String(option.value)} value={String(option.value)}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
