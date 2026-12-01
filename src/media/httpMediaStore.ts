import { staticUrl, type MediaStore } from './store';

/**
 * Kho ảnh trên cloud cho bản triển khai sau này (chưa có máy chủ trong repo).
 * Hợp đồng: POST /media (multipart, trường "file") trả { url }, DELETE /media?url=...
 */
export function createHttpMediaStore(baseUrl: string): MediaStore {
  const root = baseUrl.replace(/\/$/, '');
  const headers = (): Record<string, string> => {
    const token = window.sessionStorage.getItem('uws:token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  return {
    async put(_ownerId, blob) {
      const body = new FormData();
      body.append('file', blob, 'image.jpg');
      const response = await fetch(`${root}/media`, { method: 'POST', headers: headers(), body });
      if (!response.ok) throw new Error('upload failed');
      return ((await response.json()) as { url: string }).url;
    },
    async resolve(src) {
      return staticUrl(src);
    },
    async remove(src) {
      await fetch(`${root}/media?url=${encodeURIComponent(src)}`, { method: 'DELETE', headers: headers() });
    },
    async clear() {
      /* Máy chủ thật không xóa hàng loạt từ giao diện. */
    },
  };
}
