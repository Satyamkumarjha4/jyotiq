import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3002,
    host: true,
    proxy: {
      '/api': {
        target: process.env.VITE_BACKEND_PROXY_TARGET || 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      // Socket.IO endpoint
      '/socket.io': {
        target: process.env.VITE_BACKEND_PROXY_TARGET || 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        ws: true
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  review: {
    host: true,
    allowedHosts: ['jyotiq-solutions.astroraag.com'],
  },
})
