import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const base = import.meta.env.BASE_URL
const appPath = `${base}app/`
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches
const appEntry = location.pathname.startsWith(appPath)

if (import.meta.env.PROD && appEntry !== Boolean(standalone)) {
  location.replace(standalone ? appPath : base)
} else {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

  if (import.meta.env.PROD && standalone && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${appPath}sw.js`, { updateViaCache: 'none' })
      .catch(error => console.warn('오프라인 사용을 준비하지 못했습니다.', error))
  }
}
