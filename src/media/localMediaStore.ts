import { newId } from '../lib/format';
import { staticUrl, type MediaStore } from './store';

/* Bản demo: ảnh nằm trong IndexedDB của trình duyệt, khóa theo "<chủ sở hữu>/<mã ảnh>". */
const DB_NAME = 'uws-media';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transact<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

const urls = new Map<string, string>();
const keyOf = (src: string) => src.slice('idb:'.length);

export const localMediaStore: MediaStore = {
  async put(ownerId, blob) {
    const key = `${ownerId}/${newId('img')}`;
    await transact('readwrite', (store) => store.put(blob, key));
    return `idb:${key}`;
  },

  async resolve(src) {
    if (!src.startsWith('idb:')) return staticUrl(src);
    const cached = urls.get(src);
    if (cached) return cached;
    const blob = (await transact('readonly', (store) => store.get(keyOf(src)))) as Blob | undefined;
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    urls.set(src, url);
    return url;
  },

  async remove(src) {
    if (!src.startsWith('idb:')) return;
    const url = urls.get(src);
    if (url) URL.revokeObjectURL(url);
    urls.delete(src);
    await transact('readwrite', (store) => store.delete(keyOf(src)));
  },

  async clear() {
    urls.forEach((url) => URL.revokeObjectURL(url));
    urls.clear();
    await transact('readwrite', (store) => store.clear());
  },
};
