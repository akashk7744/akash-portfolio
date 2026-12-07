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
