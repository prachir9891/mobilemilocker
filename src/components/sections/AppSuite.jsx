import { parseLines, useSiteData } from '../../context/SiteDataContext.jsx'

export default function AppSuite() {
  const { products, getSection, loading, error } = useSiteData()
  const header = getSection('app-suite-header')
  const suiteItems = products.filter(
    (item) => !item.placement || item.placement === 'app-suite',
  )

  return (
    <section id="emi-suite" className="emi-suite">
      <div className="emi-wrap">
        <p className="emi-sub" style={{ fontWeight: '1000' }}>
          {header?.subtitle ||
            'Build your complete EMI ecosystem — Distributor, Retailer, and Customer Apps with a powerful Super Admin Panel. Simple to use, secure, and ready to scale for real business growth.'}
        </p>
        {loading && !suiteItems.length ? (
          <p className="emi-sub" role="status">
            Loading app suite…
          </p>
        ) : error && !suiteItems.length ? (
          <p className="emi-sub" role="alert">
            {error}
          </p>
        ) : !suiteItems.length ? (
          <p className="emi-sub" role="status">
            No app modules published yet.
          </p>
        ) : (
          <div className="emi-grid">
            {suiteItems.map((item) => {
              const bullets = parseLines(item.description)
              return (
                <a
                  key={item.id || item.name}
                  href={item.ctaUrl || '/mobile-emi-locker-app-development'}
                  className="emi-card-link"
                >
                  <article className="emi-card" style={{ '--accent': item.accentColor || '#6ea8ff' }}>
                    <div className="emi-media">
                      <img src={item.image} alt={item.imageAlt || item.name} loading="lazy" />
                      {item.ribbon && <span className="emi-ribbon">{item.ribbon}</span>}
                    </div>
                    <header className="emi-head">
                      <h3 style={{ textAlign: 'center' }}>{item.name}</h3>
                    </header>
                    <ul className="emi-list">
                      {bullets.map((line, idx) => (
                        <li key={idx} dangerouslySetInnerHTML={{ __html: line }} />
                      ))}
                    </ul>
                  </article>
                </a>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
