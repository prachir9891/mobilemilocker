import * as React from 'react'
import { useLocation } from 'react-router-dom'
import { Login } from '../features/account/Login.jsx'
import { Registration } from '../features/account/Registration.jsx'
import { getSession, requestJson, sendJson } from '../shared/api.js'
import { WorkspaceContext, Icon } from '../shared/components.jsx'
import { WorkspaceLayout } from './WorkspaceLayout.jsx'

function WorkspaceApp() {
  const location = useLocation()
  const [session, setSession] = React.useState(null)
  const [failed, setFailed] = React.useState('')
  const [sessionAttempt, setSessionAttempt] = React.useState(0)
  const [message, setMessage] = React.useState('')
  const [customerSettings, setCustomerSettings] = React.useState({})
  const timeout = React.useRef(null)

  React.useEffect(() => {
    const controller = new AbortController()
    setFailed('')
    getSession({ signal: controller.signal })
      .then(setSession)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setFailed(error.message || 'Unable to connect to backend API.')
        }
      })
    return () => controller.abort()
  }, [sessionAttempt])

  React.useEffect(() => {
    if (!session?.authenticated) {
      setCustomerSettings({})
      return
    }
    const controller = new AbortController()
    requestJson('/api/collections/customer-settings', { signal: controller.signal })
      .then(({ records = [] }) => {
        const nextMap = {}
        for (const item of records) {
          const cid = item.customerId || String(item.id || '').replace(/^cs-/, '')
          if (cid) nextMap[cid] = item
        }
        setCustomerSettings(nextMap)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [session?.authenticated])

  React.useEffect(() => {
    document.title = session?.authenticated
      ? 'Mobile EMI Locker — Admin Panel'
      : 'Mobile EMI Locker Super Admin Login | Developed By Devolyt Technologies'
    return () => clearTimeout(timeout.current)
  }, [session?.authenticated])

  function notify(text) {
    clearTimeout(timeout.current)
    setMessage(text)
    timeout.current = setTimeout(() => setMessage(''), 5000)
  }

  async function setProfile(profile) {
    try {
      const result = await sendJson('/api/profile', profile)
      setSession((current) => ({ ...current, user: result.profile }))
      notify('Profile updated successfully.')
    } catch (error) {
      notify(error.message)
    }
  }

  async function logout() {
    try {
      await sendJson('/api/v1/admin/auth/logout')
      setSession({ authenticated: false, user: null })
    } catch (error) {
      notify(error.message)
    }
  }

  const statuses = React.useMemo(() => {
    const map = {}
    for (const [cid, entry] of Object.entries(customerSettings)) {
      if (entry?.status) {
        map[cid] =
          entry.status.charAt(0).toUpperCase() + entry.status.slice(1).toLowerCase()
      }
    }
    return map
  }, [customerSettings])

  async function saveCustomerSetting(customerId, patch) {
    const recordId = 'cs-' + customerId
    const existing = customerSettings[customerId] || { id: recordId, customerId }
    const nextRecord = { ...existing, ...patch, id: recordId, customerId }
    setCustomerSettings((current) => ({ ...current, [customerId]: nextRecord }))
    try {
      const res = await sendJson(
        '/api/collections/customer-settings?id=' + encodeURIComponent(recordId),
        nextRecord,
      )
      if (res?.record) {
        setCustomerSettings((current) => ({ ...current, [customerId]: res.record }))
      }
    } catch (error) {
      notify(error.message || 'Could not save customer setting.')
    }
  }

  function updateStatus(id, status) {
    void saveCustomerSetting(id, { status: String(status || '').toLowerCase() })
  }

  return (
    <WorkspaceContext.Provider
      value={{
        profile: session?.user,
        permissions: session?.permissions,
        setProfile,
        notify,
        logout,
        updateStatus,
        statuses,
        customerSettings,
        saveCustomerSetting,
      }}
    >
      {!session && failed ? (
        <Login
          unavailable
          errorDetail={failed}
          onRetry={() => setSessionAttempt((attempt) => attempt + 1)}
        />
      ) : !session ? (
        <main className="session-check" aria-busy="true">
          <img className="devolyt-logo" src="/admin/assets/devolyt-logo.jpeg" alt="Devolyt Technologies" />
        </main>
      ) : session.authenticated ? (
        <WorkspaceLayout />
      ) : location.pathname === '/register' ? (
        <Registration
          onRegistered={() =>
            setSession((current) => ({ ...current, canSetUp: false }))
          }
        />
      ) : (
        <Login
          canRegister={session.canSetUp}
          onLogin={(user, permissions) =>
            setSession((current) => ({
              ...current,
              authenticated: true,
              user,
              permissions: permissions || current?.permissions,
            }))
          }
        />
      )}
      {message && (
        <div className="toast" role="status">
          <Icon name="CheckCircle2" size={18} />
          <span>{message}</span>
        </div>
      )}
    </WorkspaceContext.Provider>
  )
}

export { WorkspaceApp }
export default WorkspaceApp
