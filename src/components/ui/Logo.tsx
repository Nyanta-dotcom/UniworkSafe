import clsx from 'clsx';

const DARK_BLUE = '#004182';
const BLUE = '#0a66c2';

/** Khiên hai tông đội mũ cử nhân: hai nửa là hai bên cùng cam kết. */
function Mark({ left, right, edge, check }: { left: string; right: string; edge: string; check: string }) {
  return (
    <>
      <path d="M24 12L8 17v10c0 9.5 6.5 15.5 16 19z" fill={left} />
      <path d="M24 12l16 5v10c0 9.5-6.5 15.5-16 19z" fill={right} />
      <path d="M16 28l5.5 5.5L33 22" fill="none" stroke={check} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M24 1L37 7L24 13L11 7Z" fill={left} stroke={edge} strokeWidth="1.5" />
      <path d="M36 8v8" stroke={right} strokeWidth="2" />
    </>
  );
}

/** Nền sáng dùng khiên xanh; nền tối dùng ô vuông xanh với khiên trắng. */
export default function Logo({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <span className={clsx('inline-flex shrink-0', className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="h-full w-full dark:hidden" aria-hidden="true">
        <Mark left={DARK_BLUE} right={BLUE} edge="#ffffff" check="#ffffff" />
      </svg>
      <svg viewBox="0 0 48 48" className="hidden h-full w-full dark:block" aria-hidden="true">
        <rect width="48" height="48" rx="7" fill={BLUE} />
        <g transform="translate(5 5) scale(0.79)">
          <Mark left="#ffffff" right="#bcd8f5" edge={BLUE} check={BLUE} />
        </g>
      </svg>
    </span>
  );
}
