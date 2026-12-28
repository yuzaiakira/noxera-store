import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|react-router|scheduler)\//.test(id)) return 'vendor-react'
          if (/node_modules\/(gsap|motion|lenis)\//.test(id)) return 'vendor-motion'
          if (/node_modules\/zustand\//.test(id)) return 'vendor-state'
        },
      },
    },
  },
})
