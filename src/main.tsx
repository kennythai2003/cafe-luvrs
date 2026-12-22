import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { preloadCafes } from './lib/api'
import { STORE_KEY } from './store/AppStore'
import { storage } from './lib/storage'

await preloadCafes(JSON.stringify(storage.get(STORE_KEY, null)) + window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
