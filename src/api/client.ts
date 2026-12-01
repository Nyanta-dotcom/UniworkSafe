import { localClient } from '../server/localClient';
import type { ApiClient } from './contract';
import { createHttpClient } from './httpClient';

const baseUrl = import.meta.env.VITE_API_BASE_URL;

export const api: ApiClient =
  import.meta.env.VITE_API_MODE === 'http' && baseUrl ? createHttpClient(baseUrl) : localClient;
