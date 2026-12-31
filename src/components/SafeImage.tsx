import { useState } from 'react';
import { Shield } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#10141A] terminal-grid-bg text-[#6E7B8C] p-6 text-center"
        role="img"
        aria-label={alt}
      >
        <Shield className="w-8 h-8 text-[#22C55E]/60 mb-3" strokeWidth={1.5} />
        {fallbackTitle ? (
          <span className="text-xs font-mono text-[#9AA5B4]">{fallbackTitle}</span>
        ) : null}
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
