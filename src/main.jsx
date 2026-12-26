import '@fontsource-variable/hanken-grotesk/index.css'
import '@fontsource-variable/literata/opsz.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import AuthProvider from './context/AuthProvider'
import FeedbackProvider from './context/FeedbackProvider'
import router from './router'
import './styles/base.css'
import './styles/components.css'
import './styles/layout.css'
import './styles/pages.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FeedbackProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </FeedbackProvider>
  </StrictMode>,
)
