import type { ApiClient, CommandMap, CommandName, CommandOutput } from '../api/contract';
import type { Result } from '../types';
import { registerAccount, verifyLogin } from './auth';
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

function currentAccount(db = loadDatabase()) {
  const id = getSessionAccountId();
  return db.accounts.find((a) => a.id === id);
}

export const localClient: ApiClient = {
  isLocalDemo: true,

  async login(email, password) {
    const result = await verifyLogin(loadDatabase(), email, password);
    if (!result.ok) return result;
    setSessionAccountId(result.data.id);
    return done;
  },

  async register(draft) {
    const db = loadDatabase();
    const result = await registerAccount(db, draft);
    if (!result.ok) return result;
    saveDatabase(db);
    setSessionAccountId(result.data.id);
    return done;
  },

  async logout() {
    setSessionAccountId(null);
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
    if (result.ok) saveDatabase(db);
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
