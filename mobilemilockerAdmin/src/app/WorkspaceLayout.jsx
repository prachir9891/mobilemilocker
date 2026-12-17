import { Alerts } from '../features/admin/Alerts.jsx'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSessionHeartbeat } from '../features/account/useSessionHeartbeat.js'
import { useWorkspaceTraffic } from '../features/dashboard/analytics.js'
import { Button, Icon, Modal, useWorkspace } from '../shared/components.jsx'
import {
  adminNavigation,
  matchesNavigation,
  mobileNavigation,
} from './workspaceNavigation.js'
import { WorkspaceRoutes } from './WorkspaceRoutes.jsx'

const mobileQuery = '(max-width: 900px)'

function subscribeToMobileLayout(listener) {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

function canAccessNavPath(permissions, path) {
  if (!permissions || permissions.isAdmin) return true
  const allowed = permissions.modules || []
  if (allowed.includes('*') || allowed.includes('all')) return true
  const pathToModule = {
    '/': 'analytics',
    '/admin/sections': 'sections',
    '/admin/pricing-plans': 'pricing-plans',
    '/admin/clients': 'clients',
    '/admin/videos': 'videos',
    '/admin/products': 'products',
    '/admin/services': 'services',
    '/admin/layouts': 'layouts',
    '/admin/email': 'email',
    '/admin/media': 'media',
    '/admin/seo': 'seo',
    '/admin/settings': 'settings',
    '/admin/notifications': 'notifications',
    '/admin/header-menu': 'header-menu',
    '/admin/footer-menu': 'footer-menu',
    '/admin/pages': 'pages',
    '/admin/create-page': 'pages',
    '/admin/casestudies': 'casestudies',
    '/admin/create-casestudy': 'casestudies',
    '/admin/blogs': 'blogs',
    '/admin/blog-categories': 'categories',
    '/admin/blog-tags': 'tags',
    '/admin/faqs': 'faqs',
    '/admin/inquiries': 'inquiries',
    '/admin/admin-list': 'staff',
    '/admin/add-admin': 'staff',
    '/admin/role-permissions': 'roles',
    '/admin/activity-logs': 'analytics',
  }
  if (path.startsWith('/admin/analytics/')) return allowed.includes('analytics')
  if (path.includes('super-distributer')) return allowed.includes('super-distributors')
  const mod = pathToModule[path]
  if (!mod) return true
  if (mod === 'staff' || mod === 'roles') return false
  return allowed.includes(mod)
}

function AdminNavigation({ pathname, onNavigate, permissions }) {
  const visibleGroups = adminNavigation
    .map(([label, icon, links]) => [
      label,
      icon,
      links.filter(([, path]) => canAccessNavPath(permissions, path)),
    ])
    .filter(([, , links]) => links.length > 0)
  const activeGroup = visibleGroups.find(([, , links]) =>
    links.some(([, path]) => matchesNavigation(pathname, path)),
  )?.[0]
  const [selection, setSelection] = useState(null)
  const expandedGroup =
    selection?.pathname === pathname ? selection.group : activeGroup
  useEffect(() => {
    setSelection(null)
  }, [pathname])

  return (
    <nav className="admin-navigation" aria-label="Admin main menu">
      {visibleGroups.map(([label, icon, links], index) => {
        const active = activeGroup === label
        const expanded = expandedGroup === label
        const groupId = 'admin-group-' + index
        return (
          <section className="admin-menu-group" key={label}>
            {links.length === 1 ? (
              <Link
                to={links[0][1]}
                className={'admin-group-toggle' + (active ? ' current' : '')}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
              >
                <Icon name={icon} size={18} />
                <span>{label}</span>
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  className={
                    'admin-group-toggle' +
                    (expanded ? ' expanded' : '') +
                    (active ? ' current' : '')
                  }
                  aria-expanded={expanded}
                  aria-controls={groupId}
                  onClick={() =>
                    setSelection({ pathname, group: expanded ? null : label })
                  }
                >
                  <Icon name={icon} size={18} />
                  <span>{label}</span>
                  <Icon
                    name={expanded ? 'ChevronUp' : 'ChevronDown'}
                    size={16}
                  />
                </button>
                <div className="admin-submenu" id={groupId} hidden={!expanded}>
                  {links.map(([name, path]) => {
                    const selected = matchesNavigation(pathname, path)
                    return (
                      <Link
                        key={path}
                        to={path}
                        className={
                          'admin-submenu-link' + (selected ? ' active' : '')
                        }
                        aria-current={selected ? 'page' : undefined}
                        onClick={onNavigate}
                      >
                        {name}
                      </Link>
                    )
                  })}
                </div>
              </>
            )}
          </section>
        )
      })}
    </nav>
  )
}

export function WorkspaceLayout() {
  const { pathname } = useLocation()
  const { profile, permissions, logout } = useWorkspace()
  const isMobile = useSyncExternalStore(
    subscribeToMobileLayout,
    () => window.matchMedia(mobileQuery).matches,
  )
  const [openAtPath, setOpenAtPath] = useState(null)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const menuButton = useRef(null)
  const closeButton = useRef(null)
  const drawerOpen = isMobile && openAtPath === pathname

  useSessionHeartbeat()
  useWorkspaceTraffic()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    setOpenAtPath(null)
  }, [pathname, isMobile])
  useEffect(() => {
    if (!drawerOpen) return
    closeButton.current?.focus()
    document.body.classList.add('workspace-drawer-open')
    const onEscape = (event) => {
      if (event.key === 'Escape') {
        setOpenAtPath(null)
        requestAnimationFrame(() => menuButton.current?.focus())
      }
    }
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('keydown', onEscape)
      document.body.classList.remove('workspace-drawer-open')
    }
  }, [drawerOpen])

  function closeDrawer() {
    setOpenAtPath(null)
  }

  function dismissDrawer() {
    closeDrawer()
    requestAnimationFrame(() => menuButton.current?.focus())
  }

  return (
    <>
      <aside
        id="workspace-sidebar"
        className={'sidebar smarthr-sidebar' + (drawerOpen ? ' open' : '')}
        aria-label="Workspace navigation"
        inert={isMobile && !drawerOpen}
      >
        <div className="workspace-sidebar-brand">
          <Link
            to="/"
            className="brand"
            aria-label="Devolyt Technologies home"
            onClick={closeDrawer}
          >
            <img className="devolyt-logo" src="/admin/assets/devolyt-logo.jpeg" alt="Devolyt Technologies" />
          </Link>
          <button
            ref={closeButton}
            type="button"
            className="iconbtn workspace-drawer-close"
            aria-label="Close menu"
            onClick={dismissDrawer}
          >
            <Icon name="X" />
          </button>
        </div>
        <div className="sidebar-menu-scroll">
          <AdminNavigation pathname={pathname} onNavigate={closeDrawer} permissions={permissions} />
          <button
            type="button"
            className="admin-group-toggle"
            onClick={() => {
              closeDrawer()
              setConfirmLogout(true)
            }}
          >
            <Icon name="LogOut" size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      {drawerOpen && (
        <div
          className="drawer-shade"
          onClick={dismissDrawer}
          aria-hidden="true"
        />
      )}
      <div className="workspace" inert={drawerOpen}>
        <header className="topbar workspace-topbar">
          <div className="row workspace-header-main">
            <button
              ref={menuButton}
              type="button"
              className="iconbtn menu"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="workspace-sidebar"
              onClick={() => setOpenAtPath(pathname)}
            >
              <Icon name="Menu" />
            </button>
            <div className="header-actions">
              <Link className="header-action" to="/">
                Website Dashboard
              </Link>
              <a
                className="header-action"
                href="/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="Globe" size={18} />
                <span>View Website</span>
                <Icon name="ArrowUpRight" size={16} />
              </a>
            </div>
          </div>
          <div className="row workspace-header-right"><Alerts />
            <Link to="/account" className="header-profile">
              <img src="/admin/assets/retailer_profile.jpg" alt="My account" />
              <span>
                {profile.name}
                <small>
                  {profile.role === 'super-admin' ? 'Super Admin' : profile.role || 'Staff'}
                </small>
              </span>
            </Link>
          </div>
        </header>
        <main className="main">
          <WorkspaceRoutes />
        </main>
        <footer className="copyright-strip">
          <span className="workspace-footer-content">
            <span>
              Copyright © 2026 <strong>Mobile EMI Locker.</strong> All rights
              reserved.
            </span>
            <span className="developer-credit">
              <span>Developed By</span>
              <strong>Devolyt Technologies</strong>
            </span>
          </span>
        </footer>
      </div>
      <nav
        className="bottomnav"
        aria-label="Quick navigation"
        inert={drawerOpen || !isMobile}
      >
        {mobileNavigation.map(([label, path, icon], index) => (
          <NavLink
            end={path === '/'}
            className={'tone-' + index}
            to={path}
            key={path}
          >
            <Icon name={icon} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {confirmLogout && (
        <Modal title="Logout" onClose={() => setConfirmLogout(false)}>
          <p>Sign out of this retailer panel?</p>
          <Button onClick={logout}>Logout</Button>
        </Modal>
      )}
    </>
  )
}
