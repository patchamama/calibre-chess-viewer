import { createRoot } from 'react-dom/client'
import { App } from './shell/App'
import './shell/styles.css'
import './shell/skins.css'

createRoot(document.getElementById('root')!).render(<App />)
