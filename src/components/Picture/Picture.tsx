import { useLayoutEffect, useRef, type ImgHTMLAttributes } from 'react';
import variants from 'virtual:image-variants';

type PictureProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'srcSet' | 'sizes'> & {
  src: string;
  /** How wide the layout draws the image, as an `<img sizes>` list. */
  sizes: string;
};

/**
 * An <img> that downloads at the size it is drawn. The browser picks from the
 * smaller AVIF copies scripts/image-variants.mjs made of `src`; one that can't
 * show AVIF, or an image without copies, gets `src` itself. The <img> stays
 * the element that is styled and sized - the wrapper takes no part in layout
 * (.picture in index.css).
 */
export default function Picture({ sizes, ...img }: PictureProps) {
  const found = variants[img.src];

  /* React builds the <img> before it joins its <picture>, and one that is not
     lazy starts downloading `src` - the full-size original - in that moment,
     on top of the copy it then picks. So those get their `src` once they are
     in place. A lazy image waits by itself. */
  const { src } = img;
  const late = Boolean(found) && img.loading !== 'lazy' && !import.meta.env.SSR;
  const ref = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    if (late && ref.current) ref.current.src = src;
  }, [late, src]);

  if (!found) return <img {...img} />;
  const srcSet = found.widths.map((w) => `/img/${found.name}.${w}.avif ${w}w`).join(', ');
  return (
    <picture className="picture">
      <source type="image/avif" srcSet={srcSet} sizes={sizes} />
      <img {...img} ref={ref} src={late ? undefined : src} />
    </picture>
  );
}
