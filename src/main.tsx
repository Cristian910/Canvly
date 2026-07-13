import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './core/i18n/config'
import App from './App'

// Apply persisted theme before first render to avoid flash
try {
  const theme = JSON.parse(localStorage.getItem('canvly-theme') ?? '{}')
  if (theme?.state?.dark) document.documentElement.classList.add('dark')
} catch {}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
