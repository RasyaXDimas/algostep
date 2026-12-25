import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { endSplash } from './lib/splash'
import { applyTheme } from './lib/theme'

applyTheme()
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme())
window.addEventListener('storage', () => applyTheme()) // chosen in another tab

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
endSplash()
