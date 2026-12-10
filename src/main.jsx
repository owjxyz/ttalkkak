import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { prepareOffline, watchAppPath } from './pwa.js'

const base = import.meta.env.BASE_URL
const appPath = `${base}app/`

if (!import.meta.env.PROD || watchAppPath(window, base, appPath)) {
  const root = createRoot(document.getElementById('root'))
  function render(offlineStatus = '') {
    root.render(
      <StrictMode>
        <App />
        {offlineStatus && <p id="offline-status" className="settings-notice" role="status">{offlineStatus}</p>}
      </StrictMode>,
    )
  }

  render()
  if (import.meta.env.PROD && location.pathname.startsWith(appPath) && 'serviceWorker' in navigator) {
    prepareOffline(navigator.serviceWorker, new URL(`${appPath}sw.js`, location.href).href, render)
  }
}
