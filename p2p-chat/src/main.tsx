import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// Capacitor 平台检测 (仅在原生 APK 中生效)
const isNative = typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform

async function bootstrap() {
  if (isNative) {
    const { Capacitor } = await import('@capacitor/core')
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    try {
      await StatusBar.setStyle({ style: Style.Dark })
      await StatusBar.setBackgroundColor({ color: '#059669' })
    } catch {
      /* ignore */
    }
    void Capacitor
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

bootstrap()
