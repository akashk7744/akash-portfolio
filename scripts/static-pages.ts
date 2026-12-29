import { runnerImport, type Plugin, type PluginOption, type Rollup } from 'vite';
import { resolve } from 'path';

/* Each page of the site as its own HTML file.

   The site is drawn by React in the browser, so the HTML it used to send held
   no words at all, and every address - real or not - got the same file with
   the home page's title. Search engines, link previews and assistants that do
   not run JavaScript saw an empty page. After the bundle is built, this
   renders every page (src/static.tsx) and writes:

     index.html, projects/index.html, project/<slug>/index.html
         the page's own title, description, address, structured data, and its
         text, links and pictures as plain HTML
     404.html
         served by the host, with a real 404 status, for any other address
     sitemap.xml, llms.txt

   The plain HTML is there for whoever does not run the site's script. A
   browser that does is told so by the first line of the script in index.html,
   which keeps the plain copy from being painted, and React replaces it when it
   draws the page: visitors see exactly what they saw before. */

type Site = typeof import('../src/static');

/* When the site's content last changed, for the sitemap. Kept by hand: a date
   that moves with every build tells a search engine nothing. */
const CONTENT_UPDATED = '2026-12-29';

const PLAIN_CSS =
  '.js [data-static]{display:none}' +
  '[data-static]{max-width:46rem;margin:auto;padding:1.5rem;font:1rem/1.6 system-ui,sans-serif}' +
  '[data-static] :is(h1,h2,h3,p,ul,ol,dl,figure,blockquote){margin:0 0 1rem}' +
  '[data-static] :is(h1,h2,h3){font-weight:700;line-height:1.2}' +
  '[data-static] h1{font-size:2rem}[data-static] h2{font-size:1.5rem}' +
  '[data-static] img{max-width:100%;height:auto}' +
  '[data-static] a{text-decoration:underline}';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/* ── React's HTML, down to its content ─────────────────────────────────── */

const VOID = new Set(['area', 'br', 'col', 'hr', 'img', 'input', 'link', 'meta', 'source', 'wbr']);
/* Drawing, controls and media: nothing to read, or nothing that works without
   the script. A button's pictures are kept - the screenshots are buttons. */
const DROPPED = new Set([
  'svg', 'video', 'canvas', 'form', 'script', 'style', 'template', 'source', 'link', 'meta', 'title',
]);
const UNWRAPPED = new Set(['picture', 'button']);
const KEPT_ATTRS = new Set(['href', 'src', 'alt', 'id', 'width', 'height', 'lang', 'datetime', 'cite']);

const TOKEN = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/([a-z][\w-]*)>|<([a-z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*\/?>|[^<]+/gi;
const ATTR = /([^\s=>/]+)(?:="([^"]*)")?/g;

/** Keeps headings, text, links, lists and pictures; drops styling, drawings
    and whatever is marked as decoration (aria-hidden). */
export function contentOnly(html: string): string {
  let out = '';
  let read = 0;
  /* What to write when each open element closes; null while inside something
     dropped. `mute` is a button: only its pictures are kept. */
  const open: { tag: string; end: string; dropped: boolean; mute: boolean; name?: string; at: number }[] = [];
  const inside = (what: 'dropped' | 'mute') => open.some((o) => o[what]);

  for (const m of html.matchAll(TOKEN)) {
    if (m.index !== read) throw new Error(`unreadable HTML near "${html.slice(read, read + 60)}"`);
    read = m.index + m[0].length;
    const [token, closing, opening, rawAttrs] = m;

    if (closing) {
      const last = open.pop();
      if (last?.tag !== closing) throw new Error(`</${closing}> closes <${last?.tag}>`);
      if (last.name && !inside('dropped') && !last.dropped) {
        // a link that is only an icon, or initials, goes by its spoken name
        const text = out.slice(last.at).replace(/<[^>]*>/g, '').trim();
        if (text.length < 3) out = out.slice(0, last.at) + last.name;
      }
      if (!inside('dropped')) out += last.end;
      continue;
    }
    if (!opening) {
      if (!token.startsWith('<!') && !inside('dropped') && !inside('mute')) out += token;
      continue;
    }

    const attrs = new Map([...rawAttrs.matchAll(ATTR)].map((a) => [a[1], a[2] ?? '']));
    // the only dialog in a page as it arrives is the phone menu, closed, which
    // repeats the header's links
    const dropped =
      DROPPED.has(opening) || attrs.get('aria-hidden') === 'true' || attrs.get('role') === 'dialog';
    const skip = dropped || inside('dropped');
    const unwrapped = UNWRAPPED.has(opening) || (inside('mute') && opening !== 'img');
    if (!skip && !unwrapped) {
      // an empty alt says decoration too
      if (!(opening === 'img' && !attrs.get('alt'))) {
        const kept = [...attrs].filter(([name]) => KEPT_ATTRS.has(name));
        // lazy: the copy is not painted, so its pictures must not be fetched
        if (opening === 'img') kept.push(['loading', 'lazy']);
        out += `<${opening}${kept.map(([k, v]) => ` ${k}="${v}"`).join('')}>`;
      }
    }
    if (!VOID.has(opening))
      open.push({
        tag: opening,
        end: skip || unwrapped ? '' : `</${opening}>`,
        dropped,
        mute: opening === 'button',
        name: opening === 'a' ? attrs.get('aria-label') : undefined,
        at: out.length,
      });
  }
  if (read !== html.length || open.length) throw new Error('unreadable HTML');

  return tidy(out);
}

/** Boxes with nothing in them go, and boxes that were side by side on the page
    are kept apart in the text ("Yoke Yoga" "2024", not "Yoke Yoga2024"). */
function tidy(html: string): string {
  for (let before = ''; before !== html; ) {
    before = html;
    html = html.replace(/<(span|div|p|li|ul|ol|a|figure|section|em|header|aside)(?: id="[^"]*")?>\s*<\/\1>/g, '');
  }
  return html
    .replace(/<\/(span|code)>(?=<span|<code|[\p{L}\p{N}“#])/gu, '</$1> ')
    .replace(/([\p{L}\p{N}])<code>/gu, '$1 <code>')
    .replace(/<\/?span>/g, '')
    .replace(/\s+/g, ' ');
}

/** Stylesheets have nothing to say here. */
const noStyles: Plugin = {
  name: 'no-styles',
  enforce: 'pre',
  resolveId(id) {
    if (id.endsWith('.css')) return '\0no-styles';
  },
  load(id) {
    if (id === '\0no-styles') return 'export default {}';
  },
};

/* ── The files ─────────────────────────────────────────────────────────── */

/** The chunks and stylesheets a lazy route needs beyond the entry's own. The
    browser would only learn of them once the entry had downloaded and run; as
    links in the page they start alongside it. They are the same files the lazy
    import asks for, so nothing loads twice. */
function routeFiles(bundle: Rollup.OutputBundle, base: string, pages: string[]) {
  const chunks = Object.values(bundle).filter((c) => c.type === 'chunk');
  const seen = new Set<string>();
  const js: string[] = [];
  const css = new Set<string>();
  const walk = (file: string, note: boolean) => {
    const c = bundle[file];
    if (seen.has(file) || c?.type !== 'chunk') return;
    seen.add(file);
    if (note) {
      js.push(base + file);
      c.viteMetadata?.importedCss.forEach((f) => css.add(base + f));
    }
    c.imports.forEach((f) => walk(f, note));
  };
  const entry = chunks.find((c) => c.isEntry);
  if (entry) walk(entry.fileName, false);
  for (const page of pages) {
    const chunk = chunks.find((c) => c.facadeModuleId?.replace(/\\/g, '/').endsWith(page));
    if (!chunk) throw new Error(`no chunk for ${page}`);
    walk(chunk.fileName, true);
  }
  return [
    ...js.map((f) => `<link rel="modulepreload" crossorigin href="${f}">`),
    // a hint only, not a stylesheet: the route adds it itself, in its own order
    ...[...css].map((f) => `<link rel="preload" as="style" crossorigin href="${f}">`),
  ];
}

export function staticPages(options: {
  root: string;
  /** The lazy source files behind each path. */
  chunks: Record<string, string[]>;
  /** Fonts to preload in place of the headline's, by path: file names in src/assets/fonts. */
  headlineFonts: Record<string, string>;
  /** What src/ needs in order to load outside the browser build. */
  plugins: () => PluginOption[];
}): Plugin {
  let base = '/';
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const page = bundle['index.html'];
        if (page?.type !== 'asset') return this.warn('static-pages: no index.html, skipped');
        const template = String(page.source);

        const { module: site } = await runnerImport<Site>(resolve(options.root, 'src/static.tsx'), {
          configFile: false,
          root: options.root,
          mode: 'production',
          logLevel: 'error',
          resolve: { alias: { '@': resolve(options.root, 'src') } },
          plugins: [noStyles, ...options.plugins()],
        });

        const swap = (html: string, at: RegExp, value: string) => {
          if (!at.test(html)) this.error(`static-pages: ${at} is not in index.html`);
          return html.replace(at, (_m, a: string, b: string) => a + value + b);
        };

        const write = async (path: string, meta: { title: string; description: string }, found = true) => {
          const title = esc(meta.title);
          const about = esc(meta.description);
          let html = swap(template, /(<title>)[^<]*(<\/title>)/, title);
          html = swap(html, /(<meta name="description" content=")[^"]*(")/, about);
          for (const tag of ['property="og:', 'name="twitter:']) {
            html = swap(html, new RegExp(`(<meta ${tag}title" content=")[^"]*(")`), title);
            html = swap(html, new RegExp(`(<meta ${tag}description" content=")[^"]*(")`), about);
          }
          const url = site.SITE + path;
          const head: string[] = [];
          if (found) {
            html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url);
            html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, url);
            const data = JSON.stringify(site.structuredData(path)).replace(/</g, '\\u003c');
            head.push(`<script type="application/ld+json" data-page="${path}">${data}</script>`);
          } else {
            html = swap(html, /()<link rel="canonical"[^>]*>\s*()/, '');
            html = swap(html, /()<meta property="og:url"[^>]*>\s*()/, '');
            html = swap(html, /(<meta name="robots" content=")[^"]*(")/, 'noindex');
          }
          // after the entry's own files, which the page can do nothing without
          if (options.chunks[path]) head.push(...routeFiles(bundle, base, options.chunks[path]));
          head.push(`<style>${PLAIN_CSS}</style>`);
          html = swap(html, /()(<\/head>)/, `${head.join('\n    ')}\n  `);
          const font = options.headlineFonts[path];
          if (font) {
            const file = Object.values(bundle).find(
              (f) => f.type === 'asset' && f.names.includes(`${font}.woff2`),
            );
            if (!file) this.error(`static-pages: no font ${font}`);
            html = swap(html, /(<link rel="preload" href=")[^"]*anton[^"]*(")/, base + file.fileName);
          }
          const content = contentOnly(await site.render(path));
          return swap(html, /(<div id="root">)(<\/div>)/, `<div data-static>${content}</div>`);
        };

        for (const [path, meta] of Object.entries(site.PAGE_META)) {
          const source = await write(path, meta);
          if (path === '/') page.source = source;
          else this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source });
        }
        this.emitFile({
          type: 'asset',
          fileName: '404.html',
          source: await write('/404', site.NOT_FOUND_META, false),
        });

        const urls = Object.keys(site.PAGE_META).map(
          (path) => `  <url><loc>${site.SITE}${path}</loc><lastmod>${CONTENT_UPDATED}</lastmod></url>`,
        );
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source:
            '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            `${urls.join('\n')}\n</urlset>\n`,
        });
        this.emitFile({ type: 'asset', fileName: 'llms.txt', source: site.llmsTxt() });
      },
    },
  };
}
