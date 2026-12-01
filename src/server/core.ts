import type { CommandMap, CommandName } from '../api/contract';
import type { Account, Database, ErrorCode, Result, Role, StudentData, StudentProfile } from '../types';
import { createStudentData } from './seed';

export const ok = <T>(data: T): Result<T> => ({ ok: true, data });
export const fail = <T = undefined>(error: ErrorCode): Result<T> => ({ ok: false, error });
export const done: Result = { ok: true, data: undefined };

/** Giới hạn độ dài: chặn nội dung quá dài làm đầy bộ nhớ hoặc vỡ giao diện. */
export const LIMITS = { name: 80, short: 120, address: 200, text: 500, long: 1000 } as const;

export const tooLong = (pairs: [string | undefined, number][]): boolean =>
  pairs.some(([value, max]) => (value ?? '').length > max);

export interface Context {
  db: Database;
  account: Account;
}

export interface Command<N extends CommandName> {
  /** Vai trò được phép gọi lệnh. */
  roles: Role[];
  run: (ctx: Context, input: CommandMap[N]['input']) => Result<CommandMap[N]['output']>;
}

export type Commands<N extends CommandName> = { [K in N]: Command<K> };

export const STUDENT: Role[] = ['student'];
export const RECRUITER: Role[] = ['recruiter'];
export const BOTH: Role[] = ['student', 'recruiter'];

export const studentOf = ({ db, account }: Context): StudentProfile =>
  db.students.find((s) => s.id === account.profileId)!;

export const employerOf = ({ db, account }: Context) => db.employers.find((e) => e.id === account.profileId)!;

export function dataOf({ db, account }: Context): StudentData {
  db.studentData[account.profileId] ??= createStudentData();
  return db.studentData[account.profileId];
}

/** Bài nộp thuộc một tin của chính cơ sở đang đăng nhập. */
export function ownApplication(ctx: Context, applicationId: string) {
  const application = ctx.db.applications.find((a) => a.id === applicationId);
  const job = application && ctx.db.jobs.find((j) => j.id === application.jobId);
  return application && job?.employerId === ctx.account.profileId ? application : undefined;
}
