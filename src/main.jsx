// src/main.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Entry point for the React application.
// - Wraps the app in <BrowserRouter> for client-side routing
// - Wraps the app in <AppProvider> (our global context)
// - Imports global styles (Tailwind + custom tokens)
// ─────────────────────────────────────────────────────────────────────────────
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AppProvider } from './context/AppContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
