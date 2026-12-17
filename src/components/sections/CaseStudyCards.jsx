import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function CaseStudyCards({ authorLink = false }) {
  const { casestudies, getSection, openDetail, loading, error } = useSiteData()
  const header = getSection('casestudies-header')
  const featured = casestudies.slice(0, 4)

  function showCaseStudy(event, item) {
    event.preventDefault()
    event.stopPropagation()
    openDetail({
      title: item.name,
      image: item.image,
      meta: item.company && item.company !== item.name ? item.company : '',
      description: item.description,
      ctaUrl: '/contact-us',
      ctaLabel: 'Request Similar App',
    })
  }

  return (
    <section id="case-studies" className="cs" aria-label="Case Studies">
      <div className="cs-wrap">
        <div className="cs-head">
          <h2
            className="cs-title"
            dangerouslySetInnerHTML={{
              __html:
                header?.title || '<span class="cs-black">EMI Locker Apps</span> - Business Case Studies',
            }}
          />
          <a href={header?.ctaUrl || '/business-case-studies'} className="cs-view-all">
            {header?.ctaText || 'View All'}
          </a>
        </div>
        {authorLink ? (
          <p className="cs-sub" style={{ color: '#000' }}>
            A concise overview of real-world Mobile EMI Locker implementations for finance and lending
            operations. Shaped by the experience of{' '}
            <a
              href="https://adityagupta.co.in"
              rel="author"
              style={{ color: '#000', textDecoration: 'none' }}
            >
              <strong>Aditya Gupta, Founder &amp; CEO of Devolyt Technologies Private Limited</strong>
            </a>
            , this ecosystem reflects insights from 37+ EMI Locker systems delivered and focuses on
            enterprise-grade UI/UX, scalable architecture, and secure recovery workflows trusted across
            India.
          </p>
        ) : (
          <p
            className="cs-sub"
            dangerouslySetInnerHTML={{
              __html:
                header?.subtitle ||
                'A concise overview of real‑world Mobile EMI Locker implementations for finance and lending operations.',
            }}
          />
        )}
        {loading && !featured.length ? (
          <p className="cs-sub" role="status">
            Loading case studies…
          </p>
        ) : error && !featured.length ? (
          <p className="cs-sub" role="alert">
            {error}
          </p>
        ) : !featured.length ? (
          <p className="cs-sub" role="status">
            No case studies published yet.
          </p>
        ) : (
          <div className="cs-grid" aria-label="Case study cards">
            {featured.map((item) => (
              <article className="cs-card" key={item.id || item.name}>
                <div className="cs-logo">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </div>
                <div className="cs-card-inner">
                  <h3 className="cs-name">{item.name}</h3>
                  <p className="cs-desc">{item.description}</p>
                  <a href="#" className="cs-btn" onClick={(event) => showCaseStudy(event, item)}>
                    Read Case Study
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
