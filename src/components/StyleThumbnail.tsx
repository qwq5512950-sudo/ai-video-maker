import { Film } from 'lucide-react';
import { useState } from 'react';

interface StyleThumbnailProps {
  imageUrl?: string;
  alt: string;
  accentGradient: string;
  className?: string;
}

export function StyleThumbnail({
  imageUrl,
  alt,
  accentGradient,
  className = 'aspect-[4/3]',
}: StyleThumbnailProps) {
  const [hasError, setHasError] = useState(false);

  if (!imageUrl || hasError) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${accentGradient} flex items-center justify-center ${className}`}
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, rgba(139,92,246,0.45), transparent 55%), radial-gradient(circle at 80% 75%, rgba(6,182,212,0.4), transparent 55%)',
          }}
        />
        <div className="relative flex flex-col items-center gap-2 text-slate-300/80">
          <Film className="h-7 w-7 text-cyan-300/80" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0E111B] ${className}`}>
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080D]/80 via-transparent to-transparent" />
    </div>
  );
}
