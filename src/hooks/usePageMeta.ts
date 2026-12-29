import { useEffect } from 'react';
import { NOT_FOUND_META, PAGE_META, SITE } from '@/data/seo';

function setMeta(key: 'name' | 'property', id: string, content: string) {
  let tag = document.head.querySelector(`meta[${key}="${id}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(key, id);
    document.head.append(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Keeps the head in step with the page on screen. Every address arrives with
 * the right tags already in its HTML (see scripts/static-pages.ts), so on a
 * first visit this changes nothing; it updates those same tags, rather than
 * adding a second set, as a visitor moves between pages. `null` is the
 * not-found page.
 */
export function usePageMeta(path: string | null) {
  useEffect(() => {
    const known = path === null ? undefined : PAGE_META[path];
    const { title, description } = known ?? NOT_FOUND_META;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', known ? 'index, follow, max-image-preview:large' : 'noindex');
    for (const [key, group] of [['property', 'og'], ['name', 'twitter']] as const) {
      setMeta(key, `${group}:title`, title);
      setMeta(key, `${group}:description`, description);
    }

    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (known) {
      const url = SITE + path;
      setMeta('property', 'og:url', url);
      const link = canonical ?? document.head.appendChild(document.createElement('link'));
      link.setAttribute('rel', 'canonical');
      link.setAttribute('href', url);
    } else {
      canonical?.remove();
    }

    // the structured data in the HTML describes the page it arrived with
    const data = document.head.querySelector<HTMLElement>('script[data-page]');
    if (data && data.dataset.page !== path) data.remove();
  }, [path]);
}
