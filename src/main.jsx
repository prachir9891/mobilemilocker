import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { resolveRoute } from './resolveRoute.js'

const root = createRoot(document.getElementById('root'))
resolveRoute(window.location.pathname).then((route) => root.render(<App route={route} />))
