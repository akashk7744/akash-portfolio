import type { ImgHTMLAttributes } from 'react';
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
  if (!found) return <img {...img} />;
  const srcSet = found.widths.map((w) => `/img/${found.name}.${w}.avif ${w}w`).join(', ');
  return (
    <picture className="picture">
      <source type="image/avif" srcSet={srcSet} sizes={sizes} />
      <img {...img} />
    </picture>
  );
}
