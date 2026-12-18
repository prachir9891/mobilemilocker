import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function DynamicFaqSection({ placement = 'all', padding = '30px 0' }) {
  const { faqs, faqSeo, getSection, loading, error } = useSiteData()
  const section = getSection('faqs-header')

  const normalizedPlacement = String(placement || 'all').toLowerCase()
  const exactMatches = faqs.filter((item) => {
    const place = (item.placement || 'all').toLowerCase()
    return place === 'all' || place === normalizedPlacement
  })
  const filtered =
    exactMatches.length > 0 || normalizedPlacement === 'all'
      ? exactMatches
      : faqs.filter((item) => {
          const place = (item.placement || 'all').toLowerCase()
          return !place || place === 'faqs' || place === 'all'
        })

  const half = Math.ceil(filtered.length / 2)
  const left = filtered.slice(0, half)
  const right = filtered.slice(half)

  return (
    <section className="about-faq" style={{ padding, background: '#fff' }}>
      <div className="container" style={{ maxWidth: '95%', margin: 'auto' }}>
        <h2 style={{ fontSize: '30px', fontWeight: '900', color: '#0c53d8', textAlign: 'center' }}>
          {faqSeo?.heading || section?.title || 'Frequently Asked Questions'}
        </h2>
        {loading && !filtered.length ? (
          <p style={{ textAlign: 'center', marginTop: '24px' }} role="status">
            Loading FAQs…
          </p>
        ) : error && !filtered.length ? (
          <p style={{ textAlign: 'center', marginTop: '24px', color: '#c44f69' }} role="alert">
            {error}
          </p>
        ) : !filtered.length ? (
          <p style={{ textAlign: 'center', marginTop: '24px' }} role="status">
            No FAQs published yet.
          </p>
        ) : (
          <div id="faq-container" className="faq-grid" style={{ marginTop: '30px' }}>
            <div className="faq-col">
              {left.map((item) => (
                <details key={item.id || item.q}>
                  <summary>{item.q}</summary>
                  <p dangerouslySetInnerHTML={{ __html: item.a }} />
                </details>
              ))}
            </div>
            <div className="faq-col">
              {right.map((item) => (
                <details key={item.id || item.q}>
                  <summary>{item.q}</summary>
                  <p dangerouslySetInnerHTML={{ __html: item.a }} />
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

