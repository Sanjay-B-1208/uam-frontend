import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import federation from '@originjs/vite-plugin-federation'
import path from 'path'

export default defineConfig(({ mode }) => {
  // ── Two-level env loading ────────────────────────────────────────────────
  // 1. Root .env  → global VITE_THEME_* tokens (source of truth for UI)
  // 2. Local .env → this package's overrides (VITE_PORT, VITE_APP_MODULE, etc.)
  // Local values take priority over root values.
  const rootEnv  = loadEnv(mode, path.resolve(__dirname, '../../'), '')
  const localEnv = loadEnv(mode, __dirname, '')
  const env = { ...rootEnv, ...localEnv }

  return {
    define: {
      // Expose merged env to import.meta.env inside source code
      'import.meta.env': JSON.stringify({ ...env, MODE: mode, DEV: mode !== 'production', PROD: mode === 'production' })
    },
    plugins: [
      react(),
      tailwindcss(),
      federation({
        name: 'uam_host',
        filename: 'remoteEntry.js',
        exposes: {
          './AuthContext': './src/context/AuthContext.jsx',
          './ThemeContext': './src/context/ThemeContext.jsx',
          './api': './src/api.js',
        },
        remotes: {
          uam_shared: 'http://localhost:5001/assets/remoteEntry.js',
          uam_users: 'http://localhost:5002/assets/remoteEntry.js',
          uam_profiles: 'http://localhost:5003/assets/remoteEntry.js',
          uam_departments: 'http://localhost:5004/assets/remoteEntry.js',
          uam_audit: 'http://localhost:5005/assets/remoteEntry.js',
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
      port: parseInt(env.VITE_PORT) || 5000,
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:8080',
          changeOrigin: true,
          secure: false,
        }
      }
    },
    preview: {
      port: parseInt(env.VITE_PORT) || 5000,
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:8080',
          changeOrigin: true,
          secure: false,
        }
      }
    },
    build: {
      target: 'esnext',
      minify: false,
      cssCodeSplit: false
    }
  }
})
