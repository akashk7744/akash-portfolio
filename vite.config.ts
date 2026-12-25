import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'fs'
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

/* The routes other than Home are lazy chunks, which the browser only learns
   about once the entry bundle and the framework have downloaded and run: on a
   slow phone a deep link to a case study sat for two seconds before its own
   code was even requested. This writes a tiny script into index.html that
   reads the path and, for a split route, starts that route's chunk, its
   imports and its stylesheet alongside the entry bundle. It only hints
   downloads - React still loads and renders the route exactly as before - and
   the files are the same ones the lazy import fetches, so nothing loads twice.
   Build only; the dev server serves modules unbundled. */
function preloadRouteChunks(routes: Record<string, string>): Plugin {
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

        const map: Record<string, { js: string[]; css: string[] }> = {}
        for (const [prefix, page] of Object.entries(routes)) {
          const chunk = chunks.find((c) => c.facadeModuleId?.replace(/\\/g, '/').endsWith(page))
          if (!chunk) {
            this.warn?.(`preload-route-chunks: no chunk for ${page}`)
            continue
          }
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
          add(chunk.fileName)
          map[prefix] = { js, css: [...css] }
        }
        if (!Object.keys(map).length) return
        const script =
          `<script>(function(m,p){for(var k in m)if(p===k||p.indexOf(k+'/')===0){var r=m[k],h=document.head;` +
          `r.js.forEach(function(u){var l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.href=u;h.appendChild(l)});` +
          `r.css.forEach(function(u){var l=document.createElement('link');l.rel='preload';l.as='style';l.crossOrigin='';l.href=u;h.appendChild(l)});` +
          `break}})(${JSON.stringify(map)},location.pathname)</script>`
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
    preloadRouteChunks({ '/project': 'src/pages/ProjectDetail.tsx', '/projects': 'src/pages/Projects.tsx' }),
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
