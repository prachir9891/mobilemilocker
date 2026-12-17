import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function TrustedBrands({ children }) {
  const { clients, getSection, loading, error } = useSiteData()
  const header = getSection('trusted-brands-header')
  const sliderClients = clients.filter((item) => item.featuredOnHome !== false)
  const trackItems = sliderClients.length ? [...sliderClients, ...sliderClients] : []

  return (
    <section id="clients" className="brands-premium">
      <div style={{ maxWidth: '90%', margin: '0 auto', textAlign: 'center', width: '100%' }}>
        <div className="brands-head">
          <h2 className="brands-title">{header?.title || 'Trusted by Leading Brands'}</h2>
        </div>
        <p style={{ fontSize: '15px', color: '#555', marginBottom: '10px' }}>
          {header?.subtitle ||
            'We’ve proudly worked with top universities, startups, and growing businesses across India.'}
        </p>
        {loading && !sliderClients.length ? (
          <p role="status">Loading trusted clients…</p>
        ) : error && !sliderClients.length ? (
          <p role="alert">{error}</p>
        ) : !sliderClients.length ? (
          <p role="status">No client logos published yet.</p>
        ) : (
          <div className="clients-slider">
            <div className="clients-track">
              {trackItems.map((client, idx) => (
                <div className="client" key={(client.id || client.name) + '-' + idx}>
                  <img src={client.image} alt={client.alt || client.name} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
