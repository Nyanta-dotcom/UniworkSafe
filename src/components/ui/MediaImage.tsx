import clsx from 'clsx';
import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { mediaStore } from '../../media/client';
import { staticUrl } from '../../media/store';

interface Props {
  src: string;
  alt: string;
  className?: string;
}

export default function MediaImage({ src, alt, className }: Props) {
  const [url, setUrl] = useState<string | null>(() => staticUrl(src));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    mediaStore
      .resolve(src)
      .then((resolved) => {
        if (!active) return;
        setUrl(resolved);
        setFailed(!resolved);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [src]);

  if (failed || !url) {
    return (
      <span className={clsx('flex flex-col items-center justify-center gap-1 bg-slate-100 text-xs text-muted', className)}>
        <ImageOff size={20} aria-hidden="true" />
        {failed ? 'Chưa có ảnh' : 'Đang tải ảnh'}
      </span>
    );
  }
  return <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} className={clsx('object-cover', className)} />;
}
