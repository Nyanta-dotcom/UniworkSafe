import type { ApiClient, CommandMap, CommandName, CommandOutput } from '../api/contract';
import type { Result } from '../types';
import { changePassword, registerAccount, verifyLogin } from './auth';
import { COMMANDS } from './commands';
import {
  DATABASE_STORAGE_KEY,
  getSessionAccountId,
  loadDatabase,
  resetDatabase,
  saveDatabase,
  setSessionAccountId,
} from './database';
import { buildSnapshot } from './snapshot';

const done: Result = { ok: true, data: undefined };

/* Chống dò mật khẩu: 5 lần sai liên tiếp với một email thì khóa 30 giây (theo thẻ trình duyệt). */
const MAX_FAILS = 5;
const LOCK_MS = 30_000;
const failures = new Map<string, { count: number; lockedUntil: number }>();

function currentAccount(db = loadDatabase()) {
  const id = getSessionAccountId();
  return db.accounts.find((a) => a.id === id);
}

export const localClient: ApiClient = {
  isLocalDemo: true,

  async login(email, password) {
    const key = email.trim().toLowerCase();
    const record = failures.get(key);
    if (record && record.lockedUntil > Date.now()) return { ok: false, error: 'TOO_MANY_ATTEMPTS' };
    const result = await verifyLogin(loadDatabase(), email, password);
    if (!result.ok) {
      const count = (record?.count ?? 0) + 1;
      failures.set(key, { count: count >= MAX_FAILS ? 0 : count, lockedUntil: count >= MAX_FAILS ? Date.now() + LOCK_MS : 0 });
      return result;
    }
    failures.delete(key);
    setSessionAccountId(result.data.id);
    return done;
  },

  async register(draft) {
    const db = loadDatabase();
    const result = await registerAccount(db, draft);
    if (!result.ok) return result;
    if (!saveDatabase(db)) return { ok: false, error: 'STORAGE_FULL' };
    setSessionAccountId(result.data.id);
    return done;
  },

  async logout() {
    setSessionAccountId(null);
  },

  async changePassword(current, next) {
    const db = loadDatabase();
    const account = currentAccount(db);
    if (!account) return { ok: false, error: 'UNAUTHENTICATED' };
    const result = await changePassword(account, current, next);
    if (result.ok && !saveDatabase(db)) return { ok: false, error: 'STORAGE_FULL' };
    return result;
  },

  async getSnapshot() {
    const db = loadDatabase();
    const account = currentAccount(db);
    return account ? buildSnapshot(db, account) : null;
  },

  async execute<N extends CommandName>(name: N, input: CommandMap[N]['input']): Promise<Result<CommandOutput<N>>> {
    const db = loadDatabase();
    const account = currentAccount(db);
    if (!account) return { ok: false, error: 'UNAUTHENTICATED' };
    const command = COMMANDS[name];
    if (!command.roles.includes(account.role)) return { ok: false, error: 'FORBIDDEN' };
    const result = command.run({ db, account }, input);
    if (result.ok && !saveDatabase(db)) return { ok: false, error: 'STORAGE_FULL' };
    return result;
  },

  async resetDemo() {
    const db = resetDatabase();
    if (!currentAccount(db)) setSessionAccountId(null);
  },

  subscribe(listener) {
    const onStorage = (event: StorageEvent) => {
      if (event.key === DATABASE_STORAGE_KEY) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  },
};
