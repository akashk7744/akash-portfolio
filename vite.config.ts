import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          // Rapier inlines a ~2MB wasm blob. Left unassigned it rides along with
          // the lazy Lanyard chunk; grouped with three it would become a static
          // dependency of HeroCanvas, which every visitor loads. Must precede the
          // three rule - '@react-three/rapier' matches that test too.
          if (
            id.includes('@dimforge') ||
            id.includes('@react-three/rapier') ||
            id.includes('meshline')
          )
            return;
          // Tiny packages that both the eager app and the 3D stack depend on.
          // Left unassigned, rollup is free to park them inside whichever chunk
          // it likes - and it chose `three`. react-dom cannot mount without
          // scheduler, and lucide-react needs the babel `extends` helper, so
          // that one placement made the 1MB WebGL bundle a *static* dependency
          // of the entry: every visitor downloaded and modulepreloaded the whole
          // of three.js before the first render, on a page that may never mount
          // a canvas. Pinning them to their own 6KB chunk breaks the link.
          // Must precede the three rule. (ids can use either path separator.)
          if (
            /node_modules[\\/](scheduler|use-sync-external-store|@babel[\\/]runtime)[\\/]/.test(id)
          )
            return 'shared-runtime';
          if (id.includes('three') || id.includes('@react-three')) return 'three';
          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('node_modules/react') || id.includes('react-dom') || id.includes('react-router')) return 'vendor';
        },
      },
    },
    target: 'es2022',
  },
})
