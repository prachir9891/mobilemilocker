import { Link } from 'react-router-dom'
import { PageHeading } from '../../shared/components.jsx'

export function AdminNotFound() {
  return (
    <>
      <PageHeading title="Page not found" showEyebrow={false} />
      <Link className="btn" to="/">
        Back to dashboard
      </Link>
    </>
  )
}
