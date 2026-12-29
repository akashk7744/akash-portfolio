import { defineConfig, runnerImport, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'crypto'
import { existsSync, readFileSync, readdirSync } from 'fs'
import type { AtRule as AtRuleNode, Plugin as PostcssPlugin, Rule } from 'postcss'
import { dirname, join, resolve } from 'path'

/* @dimforge/rapier3d-compat (the physics engine behind the hero's lanyard)
   ships its 1.5 MB WebAssembly binary twice: as a real .wasm file, and
   base64-encoded inside rapier.mjs - which is the copy it actually loads. That
   turns the binary into 2.2 MB of JavaScript (601 kB over the wire against
   419 kB for the .wasm, both brotli) which the browser has to parse, then
   decode back into bytes with a JavaScript base64 decoder on the main thread,
   and only then start compiling.

   This swaps the inline copy for a fetch of the real file, emitted as a hashed
   asset: it downloads smaller, compiles while it streams in
   (WebAssembly.instantiateStreaming), and is kept in the browser's compiled
   code cache for the next visit. The same URL is exposed as
   'virtual:rapier-wasm-url', so the hero can preload it alongside the chunks.
   The URL is written into each of those two places directly (a file URL
   reference) rather than imported from a shared module: a module shared by the
   main bundle and the physics chunk would force one of them to load the other.

   Build only: the dev server pre-bundles the package and keeps the inline
   copy, and the virtual module is null there. If a rapier upgrade changes the
   shape of the file, the swap is skipped with a warning and the package works
   exactly as shipped. */
const RAPIER_WASM_ID = 'virtual:rapier-wasm-url'
function rapierWasmAsset(): Plugin {
  const resolvedId = '\0' + RAPIER_WASM_ID
  /* Finds `<decoder>.toByteArray("AGFzbQ…").buffer` - "AGFzbQ" is the wasm
     magic number in base64. Plain string search: a regex over 2 MB of base64
     backtracks badly. */
  const findInlineWasm = (code: string) => {
    const at = code.indexOf('.toByteArray("AGFzbQ')
    const close = at < 0 ? -1 : code.indexOf('").buffer', at)
    if (close < 0) return null
    let start = at
    while (start > 0 && /[\w$]/.test(code[start - 1])) start--
    return start < at ? { start, end: close + '").buffer'.length } : null
  }
  let isBuild = false
  let wasmRef: string | undefined
  return {
    name: 'rapier-wasm-asset',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    buildStart() {
      wasmRef = undefined
    },
    resolveId(id) {
      if (id === RAPIER_WASM_ID) return resolvedId
    },
    async load(id) {
      if (id !== resolvedId) return
      if (!isBuild) return 'export default null'
      const entry = await this.resolve('@dimforge/rapier3d-compat')
      if (!entry) return 'export default null'
      wasmRef ??= this.emitFile({
        type: 'asset',
        name: 'rapier_wasm3d_bg.wasm',
        source: readFileSync(join(dirname(entry.id), 'rapier_wasm3d_bg.wasm')),
      })
      return `export default import.meta.ROLLUP_FILE_URL_${wasmRef}`
    },
    transform(code, id) {
      if (!isBuild || !/[\\/]@dimforge[\\/]rapier3d-compat[\\/]rapier\.mjs$/.test(id)) return
      const inline = findInlineWasm(code)
      if (!inline) {
        this.warn('rapier: inline wasm not found, leaving the package as shipped')
        return
      }
      wasmRef ??= this.emitFile({
        type: 'asset',
        name: 'rapier_wasm3d_bg.wasm',
        source: readFileSync(join(dirname(id), 'rapier_wasm3d_bg.wasm')),
      })
      // the init function takes { module_or_path }, and awaits a Response promise
      return {
        code:
          code.slice(0, inline.start) +
          `{module_or_path:fetch(import.meta.ROLLUP_FILE_URL_${wasmRef})}` +
          code.slice(inline.end),
        map: { mappings: '' },
      }
    },
  }
}

/* Tells the pages which smaller copies of an image exist, as
   'virtual:image-variants' (used by src/components/Picture). The copies are the
   files in public/img, made by scripts/image-variants.mjs and named
   <path with ~ for />.<hash of the original>.<width>.avif - so the folder is
   its own index, and a copy whose original has since been replaced is left out
   rather than shown in place of the new image. */
const VARIANTS_ID = 'virtual:image-variants'
function imageVariants(): Plugin {
  const resolvedId = '\0' + VARIANTS_ID
  let publicDir = ''
  return {
    name: 'image-variants',
    configResolved(config) {
      publicDir = config.publicDir
    },
    resolveId(id) {
      if (id === VARIANTS_ID) return resolvedId
    },
    load(id) {
      if (id !== resolvedId) return
      const dir = join(publicDir, 'img')
      const map: Record<string, { name: string; widths: number[] }> = {}
      const names = new Map<string, number[]>()
      for (const file of existsSync(dir) ? readdirSync(dir) : []) {
        const m = /^(.+\.[0-9a-f]{8})\.(\d+)\.avif$/.exec(file)
        if (m) names.set(m[1], [...(names.get(m[1]) ?? []), Number(m[2])])
      }
      for (const [name, widths] of names) {
        const stem = name.slice(0, -9).replaceAll('~', '/')
        const original = ['.webp', '.jpg', '.png'].find((ext) => existsSync(join(publicDir, stem + ext)))
        const hash = original
          ? createHash('sha256').update(readFileSync(join(publicDir, stem + original))).digest('hex')
          : ''
        if (!hash.startsWith(name.slice(-8))) {
          this.warn(`${stem} has changed: its copies in public/img are out of date and not used. Run scripts/image-variants.mjs.`)
          continue
        }
        map[`/${stem}${original}`] = { name, widths: widths.sort((a, b) => a - b) }
      }
      return `export default ${JSON.stringify(map)}`
    },
  }
}

/* The pictures of the résumé's pages, as 'virtual:resume-pages' (used by
   src/components/ResumeViewer). Made by scripts/resume-pages.mjs and named
   <hash of the PDF>.<page>.<width>.avif or .webp, so pictures of an earlier résumé are
   never shown over a new one: the Resume links open the PDF itself instead. */
const RESUME_PAGES_ID = 'virtual:resume-pages'
function resumePages(): Plugin {
  const resolvedId = '\0' + RESUME_PAGES_ID
  let publicDir = ''
  return {
    name: 'resume-pages',
    configResolved(config) {
      publicDir = config.publicDir
    },
    resolveId(id) {
      if (id === RESUME_PAGES_ID) return resolvedId
    },
    load(id) {
      if (id !== resolvedId) return
      const pdf = readFileSync(join(publicDir, 'akash-khangare-resume.pdf'))
      const hash = createHash('sha256').update(pdf).digest('hex').slice(0, 8)
      const dir = join(publicDir, 'resume')
      const pages: Record<string, { src?: string; avif: string[] }> = {}
      for (const file of existsSync(dir) ? readdirSync(dir) : []) {
        const m = /^([0-9a-f]{8})\.(\d+)\.(\d+)\.(avif|webp)$/.exec(file)
        if (m?.[1] !== hash) continue
        const page = (pages[m[2]] ??= { avif: [] })
        if (m[4] === 'webp') page.src = `/resume/${file}`
        else page.avif.push(`/resume/${file} ${m[3]}w`)
      }
      const list = Object.values(pages).map((p) => ({ src: p.src, avif: p.avif.join(', ') }))
      if (!list.length)
        this.warn('the résumé has changed: phones open the PDF directly until scripts/resume-pages.mjs is run.')
      return `export default ${JSON.stringify(list)}`
    },
  }
}

/* The case studies' own chunks, read off the registry the site uses
   (src/pages/project/cases/index.ts), so a new project needs no entry here. */
function caseStudyRoutes(page: string): Record<string, string[]> {
  const dir = 'src/pages/project/cases'
  const registry = readFileSync(resolve(__dirname, dir, 'index.ts'), 'utf8')
  const entry = /'?([\w-]+)'?: split\(\s*\(\) => import\('\.\/(\w+)'\)/g
  return Object.fromEntries(
    [...registry.matchAll(entry)].map(([, slug, file]) => [`/project/${slug}`, [page, `${dir}/${file}.tsx`]]),
  )
}

/* The routes other than Home are lazy chunks, which the browser only learns
   about once the entry bundle and the framework have downloaded and run: on a
   slow phone a deep link to a case study sat for two seconds before its own
   code was even requested. This writes a tiny script into index.html that
   reads the path and, for a split route, starts that route's chunk, its
   imports and its stylesheet alongside the entry bundle. It only hints
   downloads - React still loads and renders the route exactly as before - and
   the files are the same ones the lazy import fetches, so nothing loads twice.
   Build only; the dev server serves modules unbundled. */
function preloadRouteChunks(routes: Record<string, string[]>): Plugin {
  let base = '/'
  return {
    name: 'preload-route-chunks',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return
        const chunks = Object.values(bundle).filter((c) => c.type === 'chunk')
        const entry = chunks.find((c) => c.isEntry)
        // what the entry already pulls in statically needs no second hint
        const loaded = new Set<string>()
        const walk = (file: string) => {
          if (loaded.has(file)) return
          loaded.add(file)
          const c = bundle[file]
          if (c?.type === 'chunk') c.imports.forEach(walk)
        }
        if (entry) walk(entry.fileName)

        // every file once, and each route as positions in that list
        const files: string[] = []
        const map: Record<string, number[]> = {}
        for (const [path, pages] of Object.entries(routes)) {
          const js: string[] = []
          const css = new Set<string>()
          const seen = new Set<string>()
          const add = (file: string) => {
            if (seen.has(file) || loaded.has(file)) return
            seen.add(file)
            const c = bundle[file]
            if (c?.type !== 'chunk') return
            js.push(base + file)
            c.viteMetadata?.importedCss.forEach((f) => css.add(base + f))
            c.imports.forEach(add)
          }
          for (const page of pages) {
            const chunk = chunks.find((c) => c.facadeModuleId?.replace(/\\/g, '/').endsWith(page))
            if (chunk) add(chunk.fileName)
            else this.warn?.(`preload-route-chunks: no chunk for ${page}`)
          }
          map[path] = [...js, ...css].map((f) => {
            if (!files.includes(f)) files.push(f)
            return files.indexOf(f)
          })
        }
        if (!Object.keys(map).length) return
        const script =
          `<script>(function(f,m,p){(m[p.replace(/\\/$/,'')]||[]).forEach(function(i){` +
          `var l=document.createElement('link'),u=f[i];` +
          `if(/css$/.test(u)){l.rel='preload';l.as='style'}else l.rel='modulepreload';` +
          `l.crossOrigin='';l.href=u;document.head.appendChild(l)})` +
          `})(${JSON.stringify(files)},${JSON.stringify(map)},location.pathname)</script>`
        /* Straight after the viewport tag: past <meta charset>, which has to
           sit in the first 1024 bytes, and ahead of the stylesheets, which
           would hold an inline script back until they had downloaded. */
        const anchor = /<meta name="viewport"[^>]*>/
        if (!anchor.test(html)) {
          this.warn?.('preload-route-chunks: no viewport meta, hint skipped')
          return
        }
        return html.replace(anchor, (m) => `${m}\n    ${script}`)
      },
    },
  }
}

/* Link previews. The crawlers behind LinkedIn, Slack and the rest do not run
   JavaScript, so every case study showed them the home page's title. This
   writes each one its own copy of index.html - the same page, with its own
   title, description and address in the head - which the host serves for that
   path ahead of the catch-all in vercel.json. */
const SITE = 'https://akashkhangare.vercel.app'
function projectHeads(): Plugin {
  type Details = Record<string, { slug: string; title: string; heroDesc: string }>
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return {
    name: 'project-heads',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const page = bundle['index.html']
        if (page?.type !== 'asset') return this.warn('project-heads: no index.html, skipped')
        const html = String(page.source)
        const { module } = await runnerImport<{ PROJECT_DETAILS: Details }>(
          resolve(__dirname, 'src/data/projectDetails.ts'),
          { configFile: false, logLevel: 'error' },
        )
        const pages = [
          {
            // as in src/pages/Projects.tsx
            path: 'projects',
            name: 'Projects',
            about:
              'Every project by Akash Khangare - UI/UX case studies across mobile apps, web platforms and design systems.',
          },
          ...Object.values(module.PROJECT_DETAILS).map((p) => ({
            path: `project/${p.slug}`,
            name: p.title,
            about: p.heroDesc,
          })),
        ]
        for (const p of pages) {
          const title = esc(`${p.name} - Akash Khangare`)
          const desc = esc(p.about)
          const url = `${SITE}/${p.path}`
          const set = (s: string, at: RegExp, value: string) => {
            if (!at.test(s)) this.error(`project-heads: ${at} is not in index.html`)
            return s.replace(at, (_m, a: string, b: string) => a + value + b)
          }
          let out = set(html, /(<title>)[^<]*(<\/title>)/, title)
          out = set(out, /(<link rel="canonical" href=")[^"]*(")/, url)
          out = set(out, /(<meta property="og:url" content=")[^"]*(")/, url)
          for (const tag of ['property="og:', 'name="twitter:']) {
            out = set(out, new RegExp(`(<meta ${tag}title" content=")[^"]*(")`), title)
            out = set(out, new RegExp(`(<meta ${tag}description" content=")[^"]*(")`), desc)
          }
          this.emitFile({ type: 'asset', fileName: `${p.path}/index.html`, source: out })
        }
      },
    },
  }
}

/* Hover effects only where a pointer can hover.

   A touch screen has no hover, so browsers fake one: the first tap on an
   element applies :hover and leaves it applied until the next tap elsewhere -
   a button that lifts or fills on hover stays lifted after being tapped, which
   reads as a stuck selected state. Every rule selecting :hover is moved behind
   @media (hover: hover) and (pointer: fine), at build time, so the stylesheets
   can keep their hover rules beside the rest of each component.

   On a mouse or trackpad the query matches and the cascade is exactly what was
   written: a mixed list such as `.a:hover, .a:focus-visible` is split, and the
   hover half is placed straight after the rule it came from, so source order
   and specificity are unchanged. Only selectors where :hover is a positive
   condition move - `:not(:hover)` means "at rest", which a touch screen always
   is, so those rules stay put. Rules already inside a hover/pointer query are
   left alone. Touch feedback comes from :active instead (src/index.css). */
const HOVER_QUERY = '(hover: hover) and (pointer: fine)'
function gateHover(): PostcssPlugin {
  // `:not(...)` groups removed first, so a hover inside one doesn't count
  const positiveHover = (sel: string) => {
    let out = ''
    for (let i = 0; i < sel.length; i++) {
      if (sel.startsWith(':not(', i)) {
        let depth = 0
        for (let j = i + 4; j < sel.length; j++) {
          if (sel[j] === '(') depth++
          else if (sel[j] === ')' && --depth === 0) {
            i = j
            break
          }
        }
        continue
      }
      out += sel[i]
    }
    return /:hover\b/.test(out)
  }
  const gated = (rule: Rule) => {
    for (let p = rule.parent; p; p = p.parent as typeof p)
      if (p.type === 'atrule' && /hover|pointer/.test((p as AtRuleNode).params)) return true
    return false
  }
  return {
    postcssPlugin: 'gate-hover',
    OnceExit(root, { AtRule }) {
      root.walkRules((rule) => {
        if (!rule.selector.includes(':hover') || gated(rule)) return
        const hover = rule.selectors.filter(positiveHover)
        if (!hover.length) return
        const rest = rule.selectors.filter((s) => !positiveHover(s))
        const media = new AtRule({ name: 'media', params: HOVER_QUERY })
        if (!rest.length) {
          rule.replaceWith(media)
          media.append(rule)
        } else {
          media.append(rule.clone({ selectors: hover }))
          rule.selectors = rest
          rule.after(media)
        }
      })
    },
  }
}

export default defineConfig({
  css: {
    postcss: { plugins: [gateHover()] },
  },
  plugins: [
    react(),
    rapierWasmAsset(),
    imageVariants(),
    resumePages(),
    preloadRouteChunks({
      '/projects': ['src/pages/Projects.tsx'],
      ...caseStudyRoutes('src/pages/project/index.ts'),
    }),
    projectHeads(),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          // Only the framework every page needs is grouped by hand, so it stays
          // cached across deploys. Everything else (three, rapier,
          // framer-motion) is split by the bundler along the lazy imports. A
          // named group also takes the dependencies of its modules, which more
          // than once turned a lazy library into something every page had to
          // preload. (ids can use either path separator.)
          if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id))
            return 'vendor';
        },
      },
    },
    target: 'es2022',
  },
})
