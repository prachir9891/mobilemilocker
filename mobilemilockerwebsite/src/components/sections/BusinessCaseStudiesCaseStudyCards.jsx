import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function BusinessCaseStudiesCaseStudyCards() {
  const { casestudies, getSection, openDetail, loading, error } = useSiteData()
  const header = getSection('casestudies-header')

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
    <section
      id="case-studies"
      className="cs in"
      aria-label="Case Studies"
      style={{ paddingTop: '110px' }}
    >
      <div className="cs-wrap">
        <div className="cs-head">
          <h2
            className="cs-title"
            dangerouslySetInnerHTML={{
              __html:
                header?.title || '<span class="cs-black">EMI Locker Apps</span> - Business Case Studies',
            }}
          />
        </div>
        <p
          className="cs-sub"
          dangerouslySetInnerHTML={{
            __html:
              header?.subtitle ||
              'A concise overview of real‑world Mobile EMI Locker implementations for finance and lending operations.',
          }}
        />
        {loading && !casestudies.length ? (
          <p className="cs-sub" role="status">
            Loading case studies…
          </p>
        ) : error && !casestudies.length ? (
          <p className="cs-sub" role="alert">
            {error}
          </p>
        ) : !casestudies.length ? (
          <p className="cs-sub" role="status">
            No case studies published yet.
          </p>
        ) : (
          <div className="cs-grid" aria-label="Case study cards">
            {casestudies.map((item) => (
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
