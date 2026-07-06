import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initTheme } from 'uam_shared'
import App from './App.jsx'
import './index.css'

// Initialize theme custom properties from .env
initTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
