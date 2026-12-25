import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import UserProvider from './context/UserProvider'
import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/kalam/latin-400.css'
import '@fontsource/kalam/latin-700.css'
import './index.css'
import { watchInstall } from './install'
import { startOffline } from './offline'
import { watchTheme } from './theme'

watchTheme()
watchInstall()
startOffline()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // ask even without a connection, because the service worker can answer with saved data
      networkMode: 'offlineFirst',
      // retry when the server is unreachable or failing, not when it rejects the request
      retry: (failures, err) => failures < 2 && !(err.response?.status < 500)
    },
    // fail without a connection, instead of waiting for one without saying so
    mutations: { networkMode: 'always' }
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </UserProvider>
    </QueryClientProvider>
  </StrictMode>
)
