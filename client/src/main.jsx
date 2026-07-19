import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google';
import './index.css'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '716519888264-7iakag820s3shohgie4qi1tnonk63i18.apps.googleusercontent.com';
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={clientId}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
