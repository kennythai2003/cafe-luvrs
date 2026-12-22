import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // google sign-in only returns to this exact port
  server: { port: 5174, strictPort: true, proxy: { '/api': 'http://localhost:3001' } },
})
