import { logoInitials, newId } from '../lib/format';
import { sha256Hex } from '../lib/sha256';
import { isValidEmail, isValidVNPhone } from '../lib/validation';
import type { Account, Database, RegisterDraft, Result } from '../types';
import { createStudentData } from './seed';

/**
 * Xác thực giả lập cho bản demo cục bộ. Dữ liệu nằm trong trình duyệt nên
 * KHÔNG phải cơ chế bảo mật thật; bản triển khai phải xác thực ở máy chủ.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  // crypto.subtle chỉ có trong ngữ cảnh an toàn (https hoặc localhost); mở bằng IP LAN qua http thì dùng bản JS.
  if (!globalThis.crypto?.subtle) return sha256Hex(bytes);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const isStrongPassword = (password: string) =>
  password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);

export async function changePassword(account: Account, current: string, next: string): Promise<Result> {
  if ((await hashPassword(current, account.passwordSalt)) !== account.passwordHash) {
    return { ok: false, error: 'WRONG_PASSWORD' };
  }
  if (!isStrongPassword(next)) return { ok: false, error: 'WEAK_PASSWORD' };
  if (current === next) return { ok: false, error: 'SAME_PASSWORD' };
  account.passwordSalt = newId('salt');
  account.passwordHash = await hashPassword(next, account.passwordSalt);
  return { ok: true, data: undefined };
}

export const findAccountByEmail = (db: Database, email: string): Account | undefined =>
  db.accounts.find((a) => normalizeEmail(a.email) === normalizeEmail(email));

export async function verifyLogin(db: Database, email: string, password: string): Promise<Result<Account>> {
  const account = findAccountByEmail(db, email);
  if (!account || (await hashPassword(password, account.passwordSalt)) !== account.passwordHash) {
    return { ok: false, error: 'INVALID_CREDENTIALS' };
  }
  return { ok: true, data: account };
}

export async function registerAccount(db: Database, draft: RegisterDraft): Promise<Result<Account>> {
  const required =
    draft.role === 'student'
      ? [draft.fullName, draft.university, draft.major, draft.studentId]
      : [draft.managerName, draft.businessName, draft.category, draft.address];
  if (required.some((value) => !value.trim())) return { ok: false, error: 'REQUIRED_FIELDS' };
  const fields = Object.values(draft).filter((v): v is string => typeof v === 'string');
  if (fields.some((v) => v.length > 200)) return { ok: false, error: 'TEXT_TOO_LONG' };
  if (!isValidEmail(draft.email)) return { ok: false, error: 'INVALID_EMAIL' };
  if (findAccountByEmail(db, draft.email)) return { ok: false, error: 'EMAIL_TAKEN' };
  if (!isStrongPassword(draft.password)) return { ok: false, error: 'WEAK_PASSWORD' };
  if (!isValidVNPhone(draft.phone)) return { ok: false, error: 'INVALID_PHONE' };

  const salt = newId('salt');
  const passwordHash = await hashPassword(draft.password, salt);
  const profileId = newId(draft.role === 'student' ? 'sv' : 'emp');
  const account: Account = {
    id: newId('acc'),
    email: normalizeEmail(draft.email),
    passwordSalt: salt,
    passwordHash,
    role: draft.role,
    profileId,
    onboarded: false,
    createdAt: new Date().toISOString(),
  };

  if (draft.role === 'student') {
    db.students.push({
      id: profileId,
      fullName: draft.fullName.trim(),
      studentId: draft.studentId.trim(),
      university: draft.university.trim(),
      major: draft.major.trim(),
      year: Math.min(6, Math.max(1, Math.round(draft.year) || 1)),
      phone: draft.phone.trim(),
      email: account.email,
      bio: '',
      trustScore: 0,
      weeklyLimit: 20,
    });
    db.studentData[profileId] = createStudentData();
  } else {
    db.employers.push({
      id: profileId,
      name: draft.businessName.trim(),
      logoText: logoInitials(draft.businessName),
      category: draft.category.trim(),
      managerName: draft.managerName.trim(),
      phone: draft.phone.trim(),
      address: draft.address.trim(),
      distanceKm: Math.max(0, draft.distanceKm || 0),
      campusName: 'VNUK - Đại học Đà Nẵng',
      verified: false,
      commitments: [],
      trustScore: 0,
    });
  }
  db.accounts.push(account);
  return { ok: true, data: account };
}
