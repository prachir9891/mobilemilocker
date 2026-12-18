import { Link } from 'react-router-dom'
import { sendJson } from '../../shared/api.js'
import { Field } from '../../shared/components.jsx'
import { AuthLayout } from './AuthLayout.jsx'
import { CredentialsForm } from './CredentialsForm.jsx'

export function Registration({ onRegistered }) {
  async function register(values) {
    const result = await sendJson('/api/v1/admin/auth/register', {
      ...values,
      address: values.city,
    })
    onRegistered()
    return result.pending
      ? 'Account registered. An administrator can activate it from Staff Login.'
      : 'Account created. Sign in to open the workspace.'
  }

  return (
    <AuthLayout
      title="Create Account"
      description="Enter your details to create your retailer account"
    >
      <CredentialsForm
        onSubmit={register}
        submitLabel="Create Account"
        newPassword
        footer={
          <p className="mt-3">
            <Link to="/">Back to sign in</Link>
          </p>
        }
      >
        <Field name="setupToken" label="Installation setup token (production only)" type="password" autoComplete="off" />
        <Field
          name="name"
          label="Retailer Full Name"
          autoComplete="name"
          required
        />
        <Field
          name="shop"
          label="Shop Name"
          autoComplete="organization"
          required
        />
        <Field
          name="city"
          label="City / Address"
          autoComplete="address-level2"
          required
        />
      </CredentialsForm>
    </AuthLayout>
  )
}
