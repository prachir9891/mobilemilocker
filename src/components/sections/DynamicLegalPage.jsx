import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function DynamicLegalPage({ slug, fallbackTitle }) {
  const { getPage, loading, error } = useSiteData()
  const page = getPage(slug)

  if (loading && !page) {
    return (
      <div className="container" style={{ paddingTop: '90px', paddingBottom: '60px' }}>
        <p role="status">Loading page content…</p>
      </div>
    )
  }

  if (error && !page) {
    return (
      <div className="container" style={{ paddingTop: '90px', paddingBottom: '60px' }}>
        <h1>{fallbackTitle}</h1>
        <p role="alert">{error}</p>
      </div>
    )
  }

  if (!page || !page.description) {
    return (
      <div className="container" style={{ paddingTop: '90px', paddingBottom: '60px' }}>
        <h1>{page?.name || fallbackTitle}</h1>
        <p role="status">Content is currently unavailable.</p>
      </div>
    )
  }

  return <div dangerouslySetInnerHTML={{ __html: page.description }} />
}

