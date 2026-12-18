import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(async ({ command }) => {
  const plugins = [react(), tailwindcss()]
  if (command === 'build') return { plugins }

  const backend = new URL('../../backend/vite-backend.js', import.meta.url)
  let proxy
  if (existsSync(backend)) {
    const backendConfig = await import(backend.href)
    plugins.push(backendConfig.autoStartBackend())
    proxy = backendConfig.backendProxy
  }

  return {
    plugins,
    server: proxy ? { proxy } : undefined,
  }
})
