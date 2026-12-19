import { Compass } from 'lucide-react';
import { useState } from 'react';

interface EditorialMediaProps {
  src: string;
  alt: string;
  mediaType?: 'image' | 'video';
  posterUrl?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  showScrim?: boolean;
  scrimDirection?: 'bottom' | 'full' | 'none';
}

export function EditorialMedia({
  src,
  alt,
  mediaType = 'image',
  posterUrl,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  showScrim = true,
  scrimDirection = 'bottom',
}: EditorialMediaProps) {
  const [failed, setFailed] = useState(false);

  const isVideo =
    mediaType === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(src.trim());

  return (
    <div className={`relative overflow-hidden bg-[var(--drop-surface)] ${className}`}>
      {!failed && src ? (
        isVideo ? (
          <video
            src={src}
            poster={posterUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover ${imgClassName}`}
          />
        ) : (
          <img
            src={src}
            alt={alt}
            loading={loading}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover ${imgClassName}`}
          />
        )
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--drop-primary) 22%, transparent), var(--drop-bg) 75%)',
          }}
        >
          <Compass className="h-8 w-8 text-[var(--drop-primary)] opacity-80" aria-hidden="true" />
          <span className="font-calligraphy text-2xl text-[var(--drop-text)]">{alt}</span>
        </div>
      )}

      {showScrim && scrimDirection === 'bottom' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
        />
      )}
      {showScrim && scrimDirection === 'full' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/85"
        />
      )}
    </div>
  );
}
