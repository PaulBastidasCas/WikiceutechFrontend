import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => {
  const apiUrl = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL

  // Mejor un despliegue detenido que una página publicada que busca la API en la computadora del visitante.
  if (command === 'build' && (process.env.RENDER || process.env.VERCEL) && (!apiUrl || apiUrl.includes('localhost'))) {
    throw new Error('Falta VITE_API_URL con la dirección pública de la API (en Render o Vercel, en las variables de entorno).')
  }

  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      css: false,
    },
  }
})
