import { useSiteData } from '../context/SiteDataContext.jsx'

export default function Portfolio() {
  const { clients, getSection, loading, error } = useSiteData()
  const header = getSection('trusted-brands-header')

  return (
    <section className="premium-clients-page mt-5 py-5">
      <div className="container pt-5">
        <div className="row">
          <h2>{header?.extraTitle || 'Our Premium Clients'}</h2>
        </div>
        {loading && !clients.length ? (
          <p className="pt-3" role="status">
            Loading clients…
          </p>
        ) : error && !clients.length ? (
          <p className="pt-3" role="alert">
            {error}
          </p>
        ) : !clients.length ? (
          <p className="pt-3" role="status">
            No clients published yet.
          </p>
        ) : (
          <div className="row pt-3">
            {clients.map((client) => (
              <div className="col-lg-2 col-md-3 col-6 mb-2" key={client.id || client.name}>
                <div className="clients-silders">
                  <img
                    src={client.portfolioImage || client.image}
                    alt={client.alt || client.name}
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
