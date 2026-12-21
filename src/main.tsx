import '@fontsource-variable/unbounded/wght.css'
import '@fontsource-variable/figtree/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './styles/index.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)

if (import.meta.env.DEV) {
  // Inspection handle for development: jump around and read live values.
  void Promise.all([import('./core/store'), import('./core/scroll'), import('./core/drag')]).then(([store, scroll, drag]) => Object.assign(window, { portfolio: { ...store, ...scroll, ...drag } }))
}
