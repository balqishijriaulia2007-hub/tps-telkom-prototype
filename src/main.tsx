import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import RekapTTR from './RekapTTR.tsx'

function Root() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const f = () => setHash(window.location.hash)
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  // Halaman utama = data nyata dari Supabase/Telegram.
  // Desain lama (data karangan di dalam kode) hanya di #desain-lama
  return hash === '#desain-lama' ? <App /> : <RekapTTR />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)