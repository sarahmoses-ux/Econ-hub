import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { indicators } from './src/data/indicators'
import { createPulseFeed } from './worker/pulse.mjs'

const pulse = createPulseFeed(indicators)
const pulsePreview = {
  name: 'econhub-pulse',
  configureServer(server: import('vite').ViteDevServer) {
    server.middlewares.use('/api/pulse', async (_req, res) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(await pulse()))
    })
  },
}

export default defineConfig(({ mode }) => {
  const { ECONHUB_API_URL } = loadEnv(mode, '.', 'ECONHUB_')
  return {
    plugins: [react(), tailwindcss(), pulsePreview],
    server: ECONHUB_API_URL ? { proxy: { '/api': ECONHUB_API_URL } } : undefined,
  }
})
