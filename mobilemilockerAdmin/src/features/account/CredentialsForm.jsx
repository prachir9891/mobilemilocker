import { useState } from 'react'
import { Icon } from '../../shared/components.jsx'

export function CredentialsForm({
  onSubmit,
  submitLabel,
  newPassword,
  children,
  footer,
  disabled = false,
  defaultEmail = '',
  defaultPassword = '',
}) {
  const [message, setMessage] = useState('')
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setSubmitting(true)
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget))
      const result = await onSubmit(values)
      if (result) setMessage(result)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit}>
      {children}
      <label className="reference-field">
        <span>Email Address</span>
        <div>
          <input name="email" type="email" autoComplete="username" defaultValue={defaultEmail} required />
          <Icon name="Mail" size={18} />
        </div>
      </label>
      <label className="reference-field">
        <span>Password</span>
        <div>
          <input
            name="password"
            minLength={newPassword ? 10 : undefined}
            maxLength={256}
            type={visible ? 'text' : 'password'}
            autoComplete={newPassword ? 'new-password' : 'current-password'}
            defaultValue={defaultPassword}
            required
          />
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
          >
            <Icon name={visible ? 'Eye' : 'EyeOff'} size={19} />
          </button>
        </div>
      </label>
      {message && (
        <p className="notice" role="alert">
          {message}
        </p>
      )}
      <button className="reference-submit" disabled={submitting || disabled} type="submit">
        {submitLabel}
      </button>
      {footer}
    </form>
  )
}
