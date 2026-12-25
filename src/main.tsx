import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { endSplash } from './lib/splash'
import { applyTheme } from './lib/theme'

applyTheme()
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme())
window.addEventListener('storage', () => applyTheme()) // chosen in another tab

function start() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  endSplash()
}

// The built page only fetches the styles ahead (firstPaint in vite.config.ts); they start to count here.
const ahead = document.querySelector<HTMLLinkElement>('link[as="style"]')
if (ahead) {
  const styles = Object.assign(document.createElement('link'), { rel: 'stylesheet', crossOrigin: '', href: ahead.href, onload: start, onerror: start })
  document.head.append(styles)
} else start()
