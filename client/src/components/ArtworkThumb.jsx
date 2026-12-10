import { useState, useEffect } from 'react';

export default function ArtworkThumb({
  imageUrl,
  color,
  alt = '',
  fallbackText = '♫',
  className = 'h-11 w-11 rounded-lg',
  textClassName = 'text-base font-bold text-white/95',
  children,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const showImg = Boolean(imageUrl) && !imgFailed;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden shadow-md ${className}`}
      style={{
        background: color || 'linear-gradient(135deg, #1DB954 0%, #191414 100%)',
      }}
    >
      {showImg ? (
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <span className={textClassName} aria-hidden="true">
          {fallbackText}
        </span>
      )}
      {children}
    </div>
  );
}
