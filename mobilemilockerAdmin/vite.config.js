import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { existsSync } from 'node:fs'

export default defineConfig(async ({ command }) => {
  const base = '/admin/'
  const plugins = [react(), tailwind()]
  if (command === 'build') return { base, plugins }

  const backend = new URL('../Backend/vite-backend.js', import.meta.url)
  let backendProxy
  if (existsSync(backend)) {
    const backendConfig = await import(backend.href)
    plugins.push(backendConfig.autoStartBackend())
    backendProxy = backendConfig.backendProxy
  } else {
    const target = process.env.ADMIN_API_TARGET || 'http://127.0.0.1:3019'
    backendProxy = {
      '/api': { target, changeOrigin: true },
      '/uploads': { target, changeOrigin: true },
    }
    console.warn(`Shared backend not found. API requests will be proxied to ${target}.`)
  }

  return {
    base,
    plugins,
    server: {
      host: true,
      port: Number(process.env.PORT || process.env.LOCAL_WEB_PORT || 5173),
      strictPort: false,
      proxy: backendProxy,
    },
    preview: {
      host: true,
      port: Number(process.env.PREVIEW_PORT || 4173),
      strictPort: false,
      proxy: backendProxy,
    },
  }
})
