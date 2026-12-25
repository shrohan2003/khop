import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { rememberEarly } from './lib/early'
import './styles/index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter>
  </StrictMode>
)

// The built site ships prerendered HTML, and React takes it over. The dev server starts with an empty page.
if (root.firstElementChild) {
  rememberEarly(root)
  hydrateRoot(root, app)
} else createRoot(root).render(app)
