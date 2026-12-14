import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true, // erreur claire si le port 5173 est déjà pris (au lieu de passer sur 5174)
    // En développement : les appels à /api sont transmis au back Express
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
