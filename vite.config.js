import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { autoStartBackend, backendProxy } from './Backend/vite-backend.js'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    autoStartBackend(),
  ],
  server: { proxy: backendProxy },
})
