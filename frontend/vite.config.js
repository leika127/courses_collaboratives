import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // En développement (npm run dev) : le port du front et l'adresse du back
  // viennent de frontend/.env (ignoré par Git), jamais du code.
  // Pour « npm run build » (Render), ce bloc ne sert pas : rien à configurer.
  if (command !== 'serve') {
    return { plugins: [react()] }
  }

  const env = loadEnv(mode, '.', '')
  if (!env.FRONT_PORT || !env.BACK_URL) {
    throw new Error(
      'FRONT_PORT ou BACK_URL manquant : copie frontend/.env.exemple en frontend/.env',
    )
  }

  return {
    plugins: [react()],
    server: {
      port: Number(env.FRONT_PORT),
      strictPort: true, // erreur claire si le port est déjà pris (au lieu d'en changer en silence)
      // Les appels à /api sont transmis au back Express
      proxy: {
        '/api': env.BACK_URL,
      },
    },
  }
})
