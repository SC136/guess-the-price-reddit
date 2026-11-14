import { useState } from 'react';
import type { PublicRound } from '../../shared/api';

type ImageProps = { src: string; alt: string; className?: string };

/** Product photo with a neutral placeholder if it fails to load. */
export const ProductImage = ({ src, alt, className }: ImageProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        className={`image-fallback ${className ?? ''}`}
        role="img"
        aria-label={alt}
      >
        No photo
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      draggable={false}
      onError={() => setFailedSrc(src)}
    />
  );
};

export const ProductCard = ({ round }: { round: PublicRound }) => (
  <article className="product">
    <div className="product-photo">
      <ProductImage src={round.imageUrl} alt={round.name} />
    </div>
    <span className="chip">{round.category}</span>
    <h2 className="clamp-2">{round.name}</h2>
    {round.description && (
      <p className="product-desc clamp-2">{round.description}</p>
    )}
  </article>
);
