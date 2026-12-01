import type { Database } from '../types';
import { createSeedDatabase } from './seed';

/** Đổi khóa khi cấu trúc hoặc dữ liệu mẫu thay đổi. */
const DB_KEY = 'uws:db:v4';
const SESSION_KEY = 'uws:session';

export const DATABASE_STORAGE_KEY = DB_KEY;

/** Đọc mới mỗi lần để hai thẻ trình duyệt cùng nhìn thấy dữ liệu mới nhất. */
export function loadDatabase(): Database {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (parsed.version === 4) return parsed;
    }
  } catch {
    /* Dữ liệu hỏng hoặc bị chặn lưu trữ: dùng dữ liệu mẫu. */
  }
  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

export function saveDatabase(db: Database): void {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* Hết dung lượng hoặc chế độ riêng tư: thay đổi chỉ tồn tại trong thao tác hiện tại. */
  }
}

export function resetDatabase(): Database {
  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

/* Phiên đăng nhập nằm ở sessionStorage: mỗi thẻ đăng nhập một tài khoản riêng. */
export function getSessionAccountId(): string | null {
  try {
    return window.sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSessionAccountId(accountId: string | null): void {
  try {
    if (accountId) window.sessionStorage.setItem(SESSION_KEY, accountId);
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* Không lưu được phiên. */
  }
}
