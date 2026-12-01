import { createHttpMediaStore } from './httpMediaStore';
import { localMediaStore } from './localMediaStore';
import type { MediaStore } from './store';

const baseUrl = import.meta.env.VITE_API_BASE_URL;

export const mediaStore: MediaStore =
  import.meta.env.VITE_API_MODE === 'http' && baseUrl ? createHttpMediaStore(baseUrl) : localMediaStore;
