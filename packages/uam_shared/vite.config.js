import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'uam_shared',
      filename: 'remoteEntry.js',
      exposes: {
        './theme': './src/theme.js',
        './theme-styles': './styles/theme.css'
      },
      shared: ['react', 'react-dom', 'react-router-dom', 'lucide-react']
    })
  ],
  server: {
    port: 5001
  },
  preview: {
    port: 5001
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
})
