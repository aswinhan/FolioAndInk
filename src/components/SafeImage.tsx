import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  isAvatar?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  isAvatar = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    if (isAvatar) {
      const initials = (fallbackTitle || alt || 'FI')
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
      return (
        <div
          aria-label={alt}
          className={`flex items-center justify-center bg-surface-subtle text-primary font-headline font-semibold ${className}`}
        >
          <span>{initials}</span>
        </div>
      );
    }

    return (
      <div
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-surface-subtle via-neutral to-surface-subtle text-primary border border-border ${className}`}
      >
        <span className="material-symbols-outlined text-[24px] text-primary/70 mb-1" aria-hidden="true">
          menu_book
        </span>
        {fallbackTitle && (
          <span className="font-headline text-xs font-semibold leading-tight text-ink line-clamp-3">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
