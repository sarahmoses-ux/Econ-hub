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
  const { APP_ORIGIN, ECONHUB_API_URL } = loadEnv(mode, '.', ['APP_ORIGIN', 'ECONHUB_'])
  const localOrigin = ECONHUB_API_URL && APP_ORIGIN ? new URL(APP_ORIGIN) : null
  const localHttp = localOrigin?.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(localOrigin.hostname)
  return {
    define: { __ECONHUB_API_CONFIGURED__: JSON.stringify(Boolean(ECONHUB_API_URL)) },
    plugins: [react(), tailwindcss(), pulsePreview],
    server: ECONHUB_API_URL ? {
      proxy: { '/api': ECONHUB_API_URL },
      ...(localHttp && {
        host: localOrigin.hostname,
        port: Number(localOrigin.port || 80),
        strictPort: true,
      }),
    } : undefined,
  }
})
