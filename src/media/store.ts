/** Nơi lưu tệp ảnh. Dữ liệu mô tả ảnh nằm ở backend; đây chỉ là nội dung tệp. */
export interface MediaStore {
  /** Lưu ảnh vào ngăn riêng của tài khoản, trả về `src` để ghi vào MediaItem. */
  put(ownerId: string, blob: Blob): Promise<string>;
  /** Địa chỉ hiển thị được cho một `src`; null nếu không tìm thấy. */
  resolve(src: string): Promise<string | null>;
  remove(src: string): Promise<void>;
  /** Xóa toàn bộ ảnh đã tải lên (khi khôi phục dữ liệu mẫu). */
  clear(): Promise<void>;
}

/** Ảnh đi kèm dự án (public/seed-media) và ảnh trên cloud không cần kho cục bộ. */
export function staticUrl(src: string): string | null {
  if (src.startsWith('seed:')) return `${import.meta.env.BASE_URL}seed-media/${src.slice(5)}`;
  return src.startsWith('https://') ? src : null;
}
