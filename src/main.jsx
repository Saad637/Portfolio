import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App'
import { PortfolioProvider } from './hooks/usePortfolio'
import './styles/index.css'

// basename makes routes work under a GitHub Pages project path such as /my-portfolio/
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

// VITE_ROUTER=hash is only for standalone previews (hosts without server-side
// routing). GitHub Pages uses the normal router.
const useHash = import.meta.env.VITE_ROUTER === 'hash'

const app = (
  <PortfolioProvider>
    <App />
  </PortfolioProvider>
)

createRoot(document.getElementById('root')).render(
  <StrictMode>{useHash ? <HashRouter>{app}</HashRouter> : <BrowserRouter basename={basename}>{app}</BrowserRouter>}</StrictMode>,
)
