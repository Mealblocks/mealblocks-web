import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.tsx'
import { MealblocksProvider } from './state/index.ts'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <MealblocksProvider>
        <App />
      </MealblocksProvider>
    </HashRouter>
  </StrictMode>,
)
