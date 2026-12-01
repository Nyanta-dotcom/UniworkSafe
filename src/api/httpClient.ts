import type { Result, Snapshot } from '../types';
import type { ApiClient, CommandMap, CommandName, CommandOutput } from './contract';

/**
 * Máy khách cho một máy chủ thật trong tương lai (chưa có máy chủ nào trong repo).
 * Bật bằng VITE_API_MODE=http và VITE_API_BASE_URL. Hợp đồng: docs/API.md.
 */
export function createHttpClient(baseUrl: string): ApiClient {
  const TOKEN_KEY = 'uws:token';
  const root = baseUrl.replace(/\/$/, '');
  const token = () => window.sessionStorage.getItem(TOKEN_KEY);

  async function request<T>(path: string, body?: unknown): Promise<Result<T>> {
    try {
      const response = await fetch(`${root}${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token() && { Authorization: `Bearer ${token()}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (response.status === 401) {
        window.sessionStorage.removeItem(TOKEN_KEY);
      }
      return (await response.json()) as Result<T>;
    } catch {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }

  async function authenticate(path: string, body: unknown): Promise<Result> {
    const result = await request<{ token: string }>(path, body);
    if (!result.ok) return result;
    window.sessionStorage.setItem(TOKEN_KEY, result.data.token);
    return { ok: true, data: undefined };
  }

  return {
    isLocalDemo: false,
    login: (email, password) => authenticate('/auth/login', { email, password }),
    register: (draft) => authenticate('/auth/register', draft),
    async logout() {
      await request('/auth/logout', {});
      window.sessionStorage.removeItem(TOKEN_KEY);
    },
    changePassword: (current, next) => request('/auth/password', { current, next }),
    async getSnapshot() {
      if (!token()) return null;
      const result = await request<Snapshot>('/me/snapshot');
      return result.ok ? result.data : null;
    },
    execute<N extends CommandName>(name: N, input: CommandMap[N]['input']) {
      return request<CommandOutput<N>>(`/commands/${name}`, { input });
    },
    async resetDemo() {
      /* Máy chủ thật không cho khôi phục dữ liệu từ giao diện. */
    },
    subscribe: () => () => {},
  };
}
