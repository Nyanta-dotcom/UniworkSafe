import clsx from 'clsx';

/** Ảnh bìa phẳng theo kiểu LinkedIn: hai mảng màu và một cung tròn, không dùng gradient. */
export default function Banner({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={clsx('relative overflow-hidden bg-banner', className)}>
      <div className="absolute -left-[20%] -top-[140%] aspect-square w-[85%] rounded-full bg-[#dbe5e7]" />
      <div className="absolute -left-[25%] -top-[150%] aspect-square w-[80%] rounded-full bg-banner" />
      <div className="absolute inset-y-0 right-0 w-[30%] bg-[#bfd0d3]" />
    </div>
  );
}
