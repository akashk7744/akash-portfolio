import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'fs'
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

export default defineConfig({
  plugins: [react(), rapierWasmAsset()],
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
