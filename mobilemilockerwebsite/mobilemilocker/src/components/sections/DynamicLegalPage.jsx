import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function DynamicLegalPage({ slug, fallbackTitle }) {
  const { getPage, loading, error } = useSiteData()
  const page = getPage(slug)

  if (loading && !page) {
    return (
      <div className="container" style={{ paddingTop: '110px', paddingBottom: '60px' }}>
        <p role="status">Loading page content…</p>
      </div>
    )
  }

  if (error && !page) {
    return (
      <div className="container" style={{ paddingTop: '110px', paddingBottom: '60px' }}>
        <h1>{fallbackTitle}</h1>
        <p role="alert">{error}</p>
      </div>
    )
  }

  if (!page || !page.description) {
    return (
      <div className="container" style={{ paddingTop: '110px', paddingBottom: '60px' }}>
        <h1>{page?.name || fallbackTitle}</h1>
        <p>{page?.metaDescription || 'Connect the backend CMS API to load the full policy document.'}</p>
        <p className="mt-3">
          For legal inquiries, contact{' '}
          <a href="mailto:info@mobileemilocker.com">info@mobileemilocker.com</a> or call{' '}
          <a href="tel:+918882653043">+91 8882653043</a>.
        </p>
      </div>
    )
  }

  return <div dangerouslySetInnerHTML={{ __html: page.description }} />
}
