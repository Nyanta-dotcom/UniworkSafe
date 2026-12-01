import { ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { prepareImage } from '../../lib/image';
import { mediaStore } from '../../media/client';
import { MAX_MEDIA } from '../../server/marketing';
import type { MediaItem, MediaKind } from '../../types';
import MediaImage from '../ui/MediaImage';

export const KIND_LABEL: Record<MediaKind, string> = { store: 'Ảnh cơ sở', poster: 'Poster' };

/** Tải một tệp vào kho ảnh của cơ sở. Dùng chung cho thư viện và form đăng tin. */
export function useMediaUpload() {
  const { run, notify } = useApp();
  const { me, media } = useRecruiter();

  return async (file: File, kind: MediaKind): Promise<MediaItem | null> => {
    if (media.length >= MAX_MEDIA) {
      notify(ERROR_MESSAGES.MEDIA_LIMIT, 'error');
      return null;
    }
    const blob = await prepareImage(file);
    if (!blob) {
      notify(ERROR_MESSAGES.INVALID_IMAGE, 'error');
      return null;
    }
    let src: string;
    try {
      src = await mediaStore.put(me.id, blob);
    } catch {
      notify('Không lưu được ảnh. Trình duyệt có thể đang chặn lưu trữ.', 'error');
      return null;
    }
    const caption = file.name.replace(/\.[^.]+$/, '');
    const result = await run('addMedia', { kind, caption, src });
    if (!result.ok) {
      await mediaStore.remove(src);
      notify(ERROR_MESSAGES[result.error], 'error');
      return null;
    }
    notify('Đã tải ảnh lên.');
    return result.data;
  };
}

export default function MediaLibrary() {
  const { run, notify } = useApp();
  const { media } = useRecruiter();
  const upload = useMediaUpload();
  const input = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<MediaKind>('store');
  const [busy, setBusy] = useState(false);

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    await upload(file, kind);
    setBusy(false);
  };

  const remove = async (item: MediaItem) => {
    const result = await run('removeMedia', { id: item.id });
    if (!result.ok) {
      notify(ERROR_MESSAGES[result.error], 'error');
      return;
    }
    await mediaStore.remove(item.src);
    notify('Đã xóa ảnh và gỡ khỏi các tin.', 'info');
  };

  return (
    <section className="card px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Ảnh của cơ sở</h2>
          <p className="text-xs text-muted">
            {media.length}/{MAX_MEDIA} ảnh. JPG, PNG, WebP tối đa 5 MB. Chỉ dùng ảnh bạn có quyền đăng.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select aria-label="Loại ảnh" className="input !w-auto py-1.5" value={kind} onChange={(e) => setKind(e.target.value as MediaKind)}>
            <option value="store">{KIND_LABEL.store}</option>
            <option value="poster">{KIND_LABEL.poster}</option>
          </select>
          <button type="button" className="btn-outline" disabled={busy || media.length >= MAX_MEDIA} onClick={() => input.current?.click()}>
            <ImagePlus size={15} /> {busy ? 'Đang tải...' : 'Tải ảnh lên'}
          </button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick} />
        </div>
      </div>

      {media.length === 0 ? (
        <p className="mt-3 text-[13px] text-muted">Chưa có ảnh. Thêm ảnh mặt tiền hoặc poster để sinh viên nhận ra cơ sở.</p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {media.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-lg border border-line">
              <MediaImage src={item.src} alt={item.caption || KIND_LABEL[item.kind]} className="aspect-video w-full" />
              <div className="flex items-center gap-1 px-2 py-1">
                <span className="min-w-0 flex-1 truncate text-xs" title={item.caption}>
                  {item.caption || KIND_LABEL[item.kind]}
                </span>
                <span className="chip-neutral">{KIND_LABEL[item.kind]}</span>
                <button type="button" className="btn-ghost !px-1" aria-label={`Xóa ảnh ${item.caption}`} onClick={() => void remove(item)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
