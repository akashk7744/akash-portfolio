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
          if (id.includes('three') || id.includes('@react-three')) return 'three';
          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('node_modules/react') || id.includes('react-dom') || id.includes('react-router')) return 'vendor';
        },
      },
    },
    target: 'es2020',
  },
})
