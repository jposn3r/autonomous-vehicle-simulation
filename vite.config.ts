import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages serves from a subpath; dev stays at root.
  base: command === 'build' ? '/autonomous-vehicle-simulation/' : '/',
  plugins: [react()],
  server: {
    // Honor harness-assigned ports; fall back to vite's default.
    port: process.env.PORT ? Number(process.env.PORT) : 5173,
    // Cross-origin isolation enables SharedArrayBuffer if we adopt it later.
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
}))
