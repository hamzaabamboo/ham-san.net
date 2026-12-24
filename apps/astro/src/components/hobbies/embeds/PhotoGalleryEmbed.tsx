import { useRef, useState } from 'react';
import { getPhotoSourceLinks } from '~/utils/hobby-links';
import { LinkRows } from './LinkRows';
import { getHostLabel } from './source';
import type { HobbyEmbedProps } from './types';
import { useReady } from './use-ready';

const maxVisibleImages = 6;

export const PhotoGalleryEmbed = ({
  images = [],
  imageAlts = [],
  links = [],
  linkedPhotoSourcesLabel = 'Linked photo sources',
  noImagesLabel = 'No images attached yet',
  imageLabel = 'Photo',
  moreLabel = 'more'
}: HobbyEmbedProps) => {
  const galleryImages = images.slice(0, maxVisibleImages);
  const hiddenCount = images.length - galleryImages.length;
  const getImageLabel = (index: number) => imageAlts[index] || `${imageLabel} ${index + 1}`;
  const ready = useReady();
  const [chosen, setChosen] = useState(0);
  const [shown, setShown] = useState(0);
  const latest = useRef(0);
  const galleryLinks = getPhotoSourceLinks(links);
  const getDisplayLabel = (link: { href: string; label: string }) => {
    const host = getHostLabel(link.href);
    if (link.label !== host && link.label !== link.href) return link.label;
    try {
      const segment = new URL(link.href).pathname.split('/').filter(Boolean)[0];
      return segment ? `${host}/${segment}` : host;
    } catch {
      return link.href;
    }
  };

  const choose = async (index: number) => {
    latest.current = index;
    setChosen(index);
    const next = new Image();
    next.src = galleryImages[index];
    await next.decode().catch(() => undefined);
    if (latest.current === index) setShown(index);
  };

  if (galleryImages.length === 0) {
    return galleryLinks.length > 0 ? (
      <div className="module-notes">
        <p>
          <strong>{linkedPhotoSourcesLabel}</strong>
        </p>
        <LinkRows links={galleryLinks.map((link) => ({ ...link, label: getDisplayLabel(link) }))} />
      </div>
    ) : (
      <p className="module-empty">{noImagesLabel}</p>
    );
  }

  return (
    <div className="hobby-gallery" aria-busy={chosen !== shown}>
      <div className="gallery-stage">
        <img
          src={galleryImages[shown]}
          alt={getImageLabel(shown)}
          width={1200}
          height={900}
          decoding="async"
        />
      </div>
      <div className="gallery-rail">
        {galleryImages.map((image, index) => (
          <button
            key={image}
            type="button"
            disabled={!ready}
            aria-label={getImageLabel(index)}
            aria-pressed={index === chosen}
            onClick={() => void choose(index)}
          >
            <img src={image} alt="" width={320} height={240} loading="lazy" decoding="async" />
          </button>
        ))}
        {hiddenCount > 0 && <p>{`+${hiddenCount} ${moreLabel}`}</p>}
      </div>
    </div>
  );
};
