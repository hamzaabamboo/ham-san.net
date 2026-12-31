import { useContext } from 'react';
import { PictureTableContext } from './MarkdownTable';
import { outlineDimensions } from './markdown-media';
import { styled } from 'styled-system/jsx';
import { formatBareUrlLabel, type KnownLinkLabels } from '~/utils/link-label';
import { Link } from '../ui/link';
import { FILENAME_ALT, URL_TEXT } from './markdown-text';

type MarkdownImageProps = {
  src?: string;
  alt: string;
  title?: string;
  linkLabels: KnownLinkLabels;
};

const VIDEO_FILE = /\.(?:mp4|webm)(?:[?#]|$)/i;

export const MarkdownImage = ({ src, alt, title, linkLabels }: MarkdownImageProps) => {
  const picture = useContext(PictureTableContext);
  const dimensions = outlineDimensions(title);
  const caption = FILENAME_ALT.test(alt) ? '' : alt;
  if (src && VIDEO_FILE.test(src)) {
    return (
      <styled.video
        src={src}
        aria-label={caption || undefined}
        controls
        playsInline
        preload="none"
        data-clip=""
        display="block"
        aspectRatio="16 / 10"
        w="full"
        maxH="70vh"
        bg={picture ? 'transparent' : 'var(--atelier-surface-lowest)'}
      />
    );
  }
  const plate = (
    <styled.div
      display="flex"
      justifyContent="center"
      alignItems="center"
      border={picture ? 'none' : '1px solid'}
      borderColor="var(--atelier-line)"
      maxW="full"
      // CMS markdown carries no intrinsic dimensions, so nothing can reserve the
      // exact box. Width/height attributes reserve it but pin the ratio: measured
      // a 140x200 portrait rendered 538x302. A floor bounds the shift to the
      // difference from 220px rather than from zero, and distorts nothing.
      minH={picture ? undefined : '220px'}
      p={picture ? '0' : '1'}
      lineHeight="0"
      bg={picture ? 'transparent' : 'var(--atelier-surface-lowest)'}
      overflow="hidden"
      // Offscreen images are not laid out until they approach the viewport, and
      // the browser remembers each box's real size after first render, so the
      // reserved height converges on the true one instead of staying a guess.
      contentVisibility={picture ? 'visible' : 'auto'}
      containIntrinsicSize={picture ? undefined : 'auto 420px'}
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        style={{
          // `width: 100%` upscaled small images to the column width and made a
          // 146px grid cell render a full-width box.
          width: picture ? '100%' : undefined,
          maxWidth: picture && dimensions ? `min(100%, ${dimensions.width}px)` : '100%',
          height: 'auto',
          maxHeight: picture ? 'none' : '70vh',
          objectFit: 'contain'
        }}
      />
    </styled.div>
  );
  if (!caption) return plate;
  return (
    <styled.figure display="flex" gap="2" flexDirection="column" maxW="full" m="0">
      {plate}
      <styled.figcaption
        maxW="42rem"
        color="var(--atelier-fg-muted)"
        fontSize="0.9375rem"
        lineHeight="1.6"
      >
        {URL_TEXT.test(caption) ? (
          <Link
            href={caption.startsWith('www.') ? `https://${caption}` : caption}
            target="_blank"
            rel="noreferrer"
            color="inherit"
          >
            {formatBareUrlLabel(caption, undefined, linkLabels)}
          </Link>
        ) : (
          caption
        )}
      </styled.figcaption>
    </styled.figure>
  );
};
