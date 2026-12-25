import { useState } from 'react';
import { Wrench } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackInitials?: string;
  fallbackTone?: string;
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  fallbackInitials,
  fallbackTone = 'from-zinc-800 to-zinc-950',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackTone} text-zinc-100 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackInitials ? (
          <span className="font-display text-xl font-bold tracking-tight text-white/90">
            {fallbackInitials}
          </span>
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <Wrench className="w-6 h-6 text-[#A3E635]" strokeWidth={1.75} />
            {fallbackTitle && (
              <span className="text-xs font-medium text-zinc-300 line-clamp-2">
                {fallbackTitle}
              </span>
            )}
          </div>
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
      loading="lazy"
    />
  );
}
