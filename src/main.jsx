import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { watchAppPath } from './pwa.js'

const base = import.meta.env.BASE_URL
const appPath = `${base}app/`

if (!import.meta.env.PROD || watchAppPath(window, base, appPath)) {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

  if (import.meta.env.PROD && location.pathname.startsWith(appPath) && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${appPath}sw.js`, { updateViaCache: 'none' })
      .catch(error => console.warn('오프라인 사용을 준비하지 못했습니다.', error))
  }
}
