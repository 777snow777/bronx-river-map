import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: process.env.NETLIFY ? '/' : '/bronx-river-map/',
  // base: '/bronx-river-map/',
  server: {
    proxy: {
      '/google-api': {
        target: 'https://script.google.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/google-api/, '')
      }
    }
  }
})
