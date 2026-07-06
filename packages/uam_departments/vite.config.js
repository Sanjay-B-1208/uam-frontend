import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import federation from '@originjs/vite-plugin-federation'
import path from 'path'

export default defineConfig(({ mode }) => {
  const rootEnv  = loadEnv(mode, path.resolve(__dirname, '../../'), '')
  const localEnv = loadEnv(mode, __dirname, '')
  const env = { ...rootEnv, ...localEnv }

  return {
    define: {
      'import.meta.env': JSON.stringify({ ...env, MODE: mode, DEV: mode !== 'production', PROD: mode === 'production' })
    },
    plugins: [
      react(),
      tailwindcss(),
      federation({
        name: 'uam_departments',
        filename: 'remoteEntry.js',
        exposes: {
          './DepartmentsView': './src/components/DepartmentsView.jsx'
        },
        remotes: {
          uam_host: 'http://localhost:5000/assets/remoteEntry.js'
        },
        shared: {
          react: { singleton: true },
          'react-dom': { singleton: true },
          'react-router-dom': { singleton: true },
          'lucide-react': { singleton: true }
        }
      })
    ],
    server: {
      port: parseInt(env.VITE_PORT) || 5004
    },
    preview: {
      port: parseInt(env.VITE_PORT) || 5004
    },
    build: {
      target: 'esnext',
      minify: false,
      cssCodeSplit: false
    }
  }
})
