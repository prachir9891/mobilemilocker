import * as React from 'react'
import * as ReactDOM from 'react-dom'
import { Download, ExternalLink, FileText, X } from '../../shared/icons.js'
import {
  distributorDocuments,
  distributorRequest,
  profilePhotoUrl,
  MR,
} from './distributorData.js'

function DistributorDetails({ id: r, onClose: d }) {
  const [h, s] = React.useState(null),
    [k, f] = React.useState(''),
    x = React.useRef()
  return (
    React.useEffect(() => {
      const M = document.activeElement,
        p = document.body.style.overflow
      ;((document.body.style.overflow = 'hidden'), x.current?.focus())
      const v = (m) => {
        if ((m.key === 'Escape' && d(), m.key === 'Tab')) {
          const y = x.current.querySelectorAll('button,a[href]')
          m.shiftKey && document.activeElement === y[0]
            ? (m.preventDefault(), y[y.length - 1]?.focus())
            : !m.shiftKey &&
              document.activeElement === y[y.length - 1] &&
              (m.preventDefault(), y[0]?.focus())
        }
      }
      return (
        document.addEventListener('keydown', v),
        distributorRequest('?id=' + encodeURIComponent(r))
          .then((m) => s(m.record))
          .catch((m) => f(m.message)),
        () => {
          ;(document.removeEventListener('keydown', v),
            (document.body.style.overflow = p),
            M?.focus())
        }
      )
    }, [r]),
    ReactDOM.createPortal(
      <div
        className={'sd-modal-backdrop'}
        onMouseDown={(M) => {
          M.target === M.currentTarget && d()
        }}
      >
        <section
          className={'sd-details-modal'}
          role={'dialog'}
          aria-modal={'true'}
          aria-label={'Super Distributor details'}
          tabIndex={-1}
          ref={x}
        >
          <header>
            <span className={'sd-eyebrow'}>{'PARTNER PROFILE'}</span>
            <button type={'button'} aria-label={'Close details'} onClick={d}>
              <X size={20} />
            </button>
          </header>
          {k ? (
            <p role={'alert'} className={'sd-error'}>
              {k}
            </p>
          ) : h ? (
            <>
              <div className={'sd-details-name'}>
                <span className={'sd-list-avatar'}>
                  {h.hasPhoto ? (
                    <img
                      src={profilePhotoUrl(h.id, h.photoVersion)}
                      alt={h.fullName}
                    />
                  ) : (
                    MR(h.fullName)
                  )}
                </span>
                <div>
                  <h2>{h.fullName}</h2>
                  <p>
                    {h.code}
                    {' · '}
                    {h.businessName || 'Super Distributor'}
                  </p>
                </div>
              </div>
              <dl className={'sd-details-grid'}>
                {[
                  ['Mobile', h.mobile],
                  ['2nd mobile', h.secondaryMobile],
                  ['Email', h.email],
                  [
                    'Address',
                    [
                      h.fullAddress,
                      h.city,
                      h.stateName,
                      h.countryName,
                      h.pinCode,
                    ]
                      .filter(Boolean)
                      .join(', '),
                  ],
                  ['Aadhaar', h.aadhaarMasked],
                  ['Personal PAN', h.panMasked],
                  ['Business GST', h.gstNo],
                  ['Status', h.status],
                  ['KYC', h.kycStatus],
                ].map(([M, p]) => (
                  <div key={M}>
                    <dt>{M}</dt>
                    <dd>{p || '—'}</dd>
                  </div>
                ))}
              </dl>
              <h3>{'Documents'}</h3>
              <div className={'sd-details-docs'}>
                {distributorDocuments.map(([M, p]) => (
                  <div key={M}>
                    <span>
                      <FileText size={16} />
                      {p}
                    </span>
                    {h.documents?.[M] ? (
                      <a
                        href={
                          '/api/v1/admin/super-distributors?id=' +
                          encodeURIComponent(r) +
                          '&document=' +
                          M
                        }
                        target={'_blank'}
                        rel={'noopener noreferrer'}
                      >
                        <Download size={15} />
                        {'View'}
                      </a>
                    ) : (
                      <small>{'Not uploaded'}</small>
                    )}
                  </div>
                ))}
              </div>
              <div className={'sd-details-social'}>
                {['instagram', 'facebook', 'linkedin', 'youtube'].map(
                  (M) =>
                    h[M] && (
                      <a
                        href={h[M]}
                        target={'_blank'}
                        rel={'noopener noreferrer'}
                        key={M}
                      >
                        {M}
                        <ExternalLink size={13} />
                      </a>
                    ),
                )}
              </div>
            </>
          ) : (
            <p role={'status'}>{'Loading profile…'}</p>
          )}
        </section>
      </div>,
      document.body,
    )
  )
}

function DistributorDetailsSection({ info: r, onClose: d }) {
  const [h, s] = React.useState(null),
    [k, f] = React.useState('')
  React.useEffect(() => {
    let M = !1
    distributorRequest('?id=' + r.id + '&section=' + r.section)
      .then((v) => {
        M || s(v)
      })
      .catch((v) => {
        M || f(v.message)
      })
    const p = (v) => {
      v.key === 'Escape' && d()
    }
    return (
      document.addEventListener('keydown', p),
      () => {
        ;((M = !0), document.removeEventListener('keydown', p))
      }
    )
  }, [r.id, r.section])
  const x = {
    distributors: 'View Distributer',
    retailers: 'View Retailer',
    keys: 'Keys History',
    report: 'Report',
  }[r.section]
  return ReactDOM.createPortal(
    <div
      className={'sd-modal-backdrop'}
      onMouseDown={(M) => {
        M.target === M.currentTarget && d()
      }}
    >
      <section
        className={'sd-details-modal'}
        role={'dialog'}
        aria-modal={'true'}
        aria-label={x}
      >
        <header>
          <h2>{x}</h2>
          <button
            type={'button'}
            autoFocus={!0}
            onClick={d}
            aria-label={'Close'}
          >
            <X size={20} />
          </button>
        </header>
        {k ? (
          <p role={'alert'}>{k}</p>
        ) : h ? (
          <>
            <h3>{h.name}</h3>
            {r.section === 'report' ? (
              <dl className={'sd-details-grid'}>
                {[
                  ['Available Keys', h.availableKeys],
                  ['Retailers', h.retailers],
                  ['Key transactions', h.transactions],
                  ['Status', h.status],
                ].map(([M, p]) => (
                  <div key={M}>
                    <dt>{M}</dt>
                    <dd>{p}</dd>
                  </div>
                ))}
              </dl>
            ) : h.rows.length ? (
              <div className={'sd-table-scroll'}>
                <table className={'sd-info-table'}>
                  <thead>
                    <tr>
                      {(['retailers', 'distributors'].includes(r.section)
                        ? ['Name', 'Mobile', 'Status']
                        : ['Date', 'Type', 'Keys']
                      ).map((M) => (
                        <th key={M}>{M}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {h.rows.map((M) => (
                      <tr key={M._id}>
                        {(['retailers', 'distributors'].includes(r.section)
                          ? [M.fullName || M.businessName, M.mobile, M.status]
                          : [
                              M.createdAt
                                ? new Date(M.createdAt).toLocaleString(
                                    'en-IN',
                                    {
                                      timeZone: 'Asia/Kolkata',
                                    },
                                  )
                                : '—',
                              M.type,
                              M.quantity,
                            ]
                        ).map((p, v) => (
                          <td key={v}>{p ?? '—'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={'sd-list-empty'}>
                <FileText size={30} />
                <p>
                  {r.section === 'distributors'
                    ? 'No distributors linked to this Super Distributor.'
                    : r.section === 'retailers'
                      ? 'No retailers linked to this Super Distributor.'
                      : 'No key transactions recorded for this Super Distributor.'}
                </p>
              </div>
            )}
          </>
        ) : (
          <p>{'Loading…'}</p>
        )}
      </section>
    </div>,
    document.body,
  )
}

export { DistributorDetails, DistributorDetailsSection }
