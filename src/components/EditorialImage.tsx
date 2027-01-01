import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface EditorialImageProps {
  src?: string | null;
  alt: string;
  aspectClass?: string;
  className?: string;
  caption?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  caption,
  priority = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  const showFallback = !src || failed;

  return (
    <figure className={`m-0 ${className}`}>
      <div className={`relative w-full overflow-hidden bg-[#F7F7F4] ${aspectClass}`}>
        {showFallback ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F7F4] via-[#EFEFEB] to-[#E9F0DD]">
            <ImageIcon className="w-6 h-6 text-[#70706B] mb-2" strokeWidth={1.5} />
            <span className="font-serif text-sm text-[#4A4A46] line-clamp-2 max-w-[260px]">
              {alt || 'SUNDAY OJUM'}
            </span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs text-[#70706B] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
