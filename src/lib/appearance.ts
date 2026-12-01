import type { ThemeMode } from '../types';

const KEY = 'uws:appearance';

interface Appearance {
  theme: ThemeMode;
  reduceMotion: boolean;
}

const DEFAULT: Appearance = { theme: 'system', reduceMotion: false };

function remembered(): Appearance {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...DEFAULT, ...(JSON.parse(raw) as Partial<Appearance>) } : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

/**
 * Gắn class "dark" và "reduce-motion" lên <html>. Không truyền tham số thì dùng lựa chọn
 * nhớ trên thiết bị (trang đăng nhập). Trả về hàm hủy theo dõi chế độ của hệ thống.
 */
export function applyAppearance(next?: Appearance): () => void {
  const appearance = next ?? remembered();
  if (next) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* Không nhớ được trên thiết bị: vẫn áp dụng trong phiên. */
    }
  }
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const paint = () => {
    const dark = appearance.theme === 'dark' || (appearance.theme === 'system' && media.matches);
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
  };
  paint();
  root.classList.toggle('reduce-motion', appearance.reduceMotion);
  media.addEventListener('change', paint);
  return () => media.removeEventListener('change', paint);
}
