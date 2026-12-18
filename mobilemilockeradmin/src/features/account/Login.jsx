import { Link } from 'react-router-dom'
import { sendJson } from '../../shared/api.js'
import { AuthLayout } from './AuthLayout.jsx'
import { CredentialsForm } from './CredentialsForm.jsx'

const title = 'Super Admin - Login'
const devDefaultEmail = import.meta.env.DEV ? 'admin@mobileemilocker.com' : ''
const devDefaultPassword = import.meta.env.DEV ? 'Admin@123456' : ''

export function Login({ canSetUp, onLogin, unavailable = false, errorDetail = '', onRetry }) {
  async function signIn(values) {
    const result = await sendJson('/api/v1/admin/auth/login', values)
    onLogin(result.user, result.permissions)
  }

  return (
    <AuthLayout title={title}>
      {unavailable && (
        <div className="notice" role="alert">
          <p>Sign-in is temporarily unavailable. Please check the connection and try again.</p>
          {errorDetail && <p style={{ fontSize: '12px', opacity: 0.85, marginTop: '4px' }}>{errorDetail}</p>}
          <button type="button" className="btn" onClick={onRetry}>Try again</button>
        </div>
      )}
      <CredentialsForm
        disabled={unavailable}
        onSubmit={signIn}
        submitLabel={title}
        defaultEmail={devDefaultEmail}
        defaultPassword={devDefaultPassword}
        footer={
          <>
            {import.meta.env.DEV && (
              <p className="reference-setup-link">
                Default login: <code>admin@mobileemilocker.com</code> / <code>Admin@123456</code>
              </p>
            )}
            {canSetUp && (
              <p className="reference-setup-link">
                <Link to="/register">Create the first administrator</Link>
              </p>
            )}
          </>
        }
      />
    </AuthLayout>
  )
}
