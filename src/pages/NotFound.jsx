import { useEffect } from 'react'
import { useSiteData } from '../context/SiteDataContext.jsx'

export default function NotFound() {
  const { getPage, loading } = useSiteData()
  const customPage = getPage(window.location.pathname)

  useEffect(() => {
    if (customPage?.metaTitle || customPage?.name) {
      document.title = customPage.metaTitle || customPage.name + ' | Mobile EMI Locker'
    }
    const metaDesc = document.querySelector('meta[name=description]')
    if (metaDesc && customPage?.metaDescription) {
      metaDesc.content = customPage.metaDescription
    }
  }, [customPage])

  if (loading && !customPage) {
    return (
      <main className="page-panel">
        <p role="status">Loading page…</p>
      </main>
    )
  }

  if (customPage) {
    return (
      <main className="page-panel">
        {/<h1[\s>]/i.test(customPage.description || '') ? null : (
          <h1 className="mb-4">{customPage.name}</h1>
        )}
        {customPage.description ? (
          <div dangerouslySetInnerHTML={{ __html: customPage.description }} />
        ) : (
          <p className="my-3">This page has no published body content yet.</p>
        )}
      </main>
    )
  }

  return (
    <main className="page-panel">
      <h1>Page not found</h1>
      <p className="my-3">The page you requested is unavailable.</p>
      <a className="btn btn-primary" href="/">
        Back to Home
      </a>
    </main>
  )
}
