import { createRoot } from 'react-dom/client'
import { App } from './shell/App'
import { keepFresh } from './shell/fresh'
import { VERSION } from './version'
import { lang } from './i18n'
import './shell/styles.css'
import './shell/skins.css'

keepFresh()
document.documentElement.lang = lang
createRoot(document.getElementById('root')!).render(<><App /><span className="version">v{VERSION}</span></>)
