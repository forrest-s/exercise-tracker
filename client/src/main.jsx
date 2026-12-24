import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import UserProvider from './context/UserProvider'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // retry when the server is unreachable or failing, not when it rejects the request
      retry: (failures, err) => failures < 2 && !(err.response?.status < 500)
    }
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
