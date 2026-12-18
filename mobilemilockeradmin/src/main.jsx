import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { WorkspaceApp } from './app/App.jsx'
import './styles/index.css'

if (!window.location.hash && window.location.pathname.startsWith('/admin/')) {
  const subpath = window.location.pathname.slice('/admin'.length)
  if (subpath && subpath !== '/') {
    const normalized = subpath.startsWith('/admin/') ? subpath : '/admin' + subpath
    window.history.replaceState(null, '', '/admin/#' + normalized + window.location.search)
  }
}

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <WorkspaceApp />
  </HashRouter>,
)
