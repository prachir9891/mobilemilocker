export default function DetailDialog({ detail, close }) {
  return (
    <div
      id="card-detail"
      className="modal site-detail-dialog"
      tabIndex={-1}
      aria-labelledby="card-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h2 id="card-detail-title" className="modal-title h5">
              {detail?.title}
            </h2>
            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
          </div>
          <div className="modal-body">
            {detail?.image && (
              <div style={{ marginBottom: '14px', textAlign: 'center' }}>
                <img
                  src={detail.image}
                  alt={detail?.title || ''}
                  style={{ maxHeight: '220px', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }}
                />
              </div>
            )}
            {(detail?.meta || detail?.category || detail?.author || detail?.date) && (
              <p className="text-muted small mb-2">
                {[detail.meta, detail.category, detail.author, detail.date].filter(Boolean).join(' · ')}
              </p>
            )}
            {detail?.html ? (
              <div dangerouslySetInnerHTML={{ __html: detail.html }} />
            ) : (
              <p style={{ whiteSpace: 'pre-line' }}>{detail?.description}</p>
            )}
            {Array.isArray(detail?.faqs) && detail.faqs.filter((f) => f?.q && f?.a).length > 0 && (
              <div className="mt-3 pt-2 border-top">
                <h3 className="h6 mb-2">Frequently Asked Questions</h3>
                {detail.faqs
                  .filter((f) => f?.q && f?.a)
                  .map((faq, idx) => (
                    <details key={faq.id || idx} className="mb-2">
                      <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{faq.q}</summary>
                      <p className="mt-1 mb-0">{faq.a}</p>
                    </details>
                  ))}
              </div>
            )}
          </div>
          <div className="modal-footer">
            <a className="btn btn-primary" href={detail?.ctaUrl || '/contact-us'}>
              {detail?.ctaLabel || 'Contact Us'}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
