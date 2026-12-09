import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/600.css'
import '@fontsource/roboto/700.css'
import { AppRouter } from './components/AppRouter'
import { DemoProvider } from './components/DemoProvider'
import './tokens/tokens.css'
import './components/App.css'
import './components/DashboardResponsive.css'
import './components/MapWorkspaceResponsive.css'

const root = document.getElementById('root')

if (!root) throw new Error('Root element not found')

createRoot(root).render(
  <StrictMode>
    <DemoProvider><AppRouter pageLoadDelay={500} /></DemoProvider>
  </StrictMode>,
)
