import { downloadCsv, readCsv } from '../../shared/csv.js'
import { sendJson } from '../../shared/api.js'
import * as React from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import * as ReactDOM from 'react-dom'
import {
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CloudUpload,
  Download,
  EllipsisVertical,
  Eye,
  FileText,
  LoaderCircle,
  Pencil,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from '../../shared/icons.js'
import {
  distributorDocuments,
  distributorRequest,
  profilePhotoUrl,
  MR,
} from './distributorData.js'
import {
  DistributorDetails,
  DistributorDetailsSection,
} from './DistributorDetails.jsx'

function DistributorRowActions({
  item: r,
  onView: d,
  onAction: h,
  onInfo: s,
  busy: k,
}) {
  const [f, x] = React.useState(null),
    M = React.useRef(),
    p = React.useRef()
  React.useEffect(() => {
    if (!f) return
    const m = (L) => {
        !M.current?.contains(L.target) &&
          !p.current?.contains(L.target) &&
          x(null)
      },
      y = (L) => {
        L.key === 'Escape' && (x(null), M.current?.focus())
      }
    return (
      document.addEventListener('pointerdown', m),
      document.addEventListener('keydown', y),
      window.addEventListener('resize', m),
      () => {
        ;(document.removeEventListener('pointerdown', m),
          document.removeEventListener('keydown', y),
          window.removeEventListener('resize', m))
      }
    )
  }, [f])
  const v = (m) => {
    ;(x(null), h(r, m))
  }
  return (
    <>
      <button
        ref={M}
        type={'button'}
        className={'sd-more'}
        aria-label={'Actions for ' + r.fullName}
        aria-expanded={!!f}
        onClick={() => {
          if (f) {
            x(null)
            return
          }
          const m = M.current.getBoundingClientRect()
          x({
            top: Math.max(8, Math.min(m.bottom + 6, window.innerHeight - 370)),
            left: Math.max(8, Math.min(m.right - 185, window.innerWidth - 193)),
          })
        }}
      >
        <EllipsisVertical size={19} />
      </button>
      {f &&
        ReactDOM.createPortal(
          <div ref={p} className={'sd-action-menu'} style={f}>
            <button
              type={'button'}
              onClick={() => {
                ;(x(null), d(r.id))
              }}
            >
              <Eye size={15} />
              {'View Details'}
            </button>
            {[
              ['distributors', 'View Distributer', Building2],
              ['retailers', 'View Retailer', Users],
              ['keys', 'Keys History', RefreshCw],
              ['report', 'Report', FileText],
            ].map(([m, y, L]) => (
              <button
                type={'button'}
                onClick={() => {
                  ;(x(null),
                    s({
                      id: r.id,
                      section: m,
                    }))
                }}
                key={m}
              >
                <L size={15} />
                {y}
              </button>
            ))}
            {r.status !== 'deleted' ? (
              <>
                <Link
                  to={'/admin/create-super-distributer?edit=' + r.id}
                  onClick={() => x(null)}
                >
                  <Pencil size={15} />
                  {'Edit'}
                </Link>
                <button
                  type={'button'}
                  disabled={k}
                  onClick={() => v('status')}
                >
                  <Power size={15} />
                  {r.status === 'active' ? 'Disable' : 'Enable'}
                </button>
                {r.kycStatus !== 'verified' && (
                  <button
                    type="button"
                    disabled={k}
                    onClick={() => v('approve')}
                  >
                    <ShieldCheck size={15} />
                    Approve KYC
                  </button>
                )}
                {r.kycStatus !== 'rejected' && (
                  <button
                    type="button"
                    disabled={k}
                    onClick={() => v('reject')}
                  >
                    <X size={15} />
                    Reject KYC
                  </button>
                )}
                <button
                  type={'button'}
                  className={'sd-danger'}
                  disabled={k}
                  onClick={() => v('delete')}
                >
                  <Trash2 size={15} />
                  {'Delete'}
                </button>
              </>
            ) : (
              <button type={'button'} disabled={k} onClick={() => v('restore')}>
                <RotateCcw size={15} />
                {'Restore'}
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}

function DistributorFilters({
  view,
  initialStatus: r,
  initialKyc = '',
  onApply: d,
  loading: h,
  onRefresh: s,
}) {
  const k = {
      search: '',
      nationalStockistId: '',
      country: '',
      state: '',
      city: '',
      status: r,
      kyc: initialKyc,
      fromDate: '',
      toDate: '',
    },
    [f, x] = React.useState(k),
    [M, p] = React.useState([]),
    [v, m] = React.useState([]),
    [y, L] = React.useState({}),
    [w, z] = React.useState([]),
    [j, S] = React.useState('')
  ;(React.useEffect(() => {
    ;(fetch('/admin/assets/locations/countries.json')
      .then((B) => B.json())
      .then(p)
      .catch(() => S('Unable to load countries.')),
      distributorRequest('?options=1')
        .then((B) => z(Array.isArray(B.stockists) ? B.stockists : []))
        .catch(() => S('Unable to load National Stockists.')))
  }, []),
    React.useEffect(() => {
      let B = !1
      return (
        m([]),
        L({}),
        f.country &&
          fetch('/admin/assets/locations/' + f.country + '.json')
            .then((P) => P.json())
            .then((P) => {
              B || (m(P.states), L(P.cities))
            })
            .catch(() => S('Unable to load locations.')),
        () => {
          B = !0
        }
      )
    }, [f.country]),
    React.useEffect(() => {
      x((B) => ({
        ...B,
        status: r,
        kyc: initialKyc,
      }))
    }, [r, initialKyc]))
  const E = (B) => {
      const { name: P, value: J } = B.target
      x((Z) => ({
        ...Z,
        [P]: J,
        ...(P === 'country'
          ? {
              state: '',
              city: '',
            }
          : {}),
        ...(P === 'state'
          ? {
              city: '',
            }
          : {}),
      }))
    },
    V = (B) => {
      if (
        (B.preventDefault(), f.fromDate && f.toDate && f.fromDate > f.toDate)
      ) {
        S('End date must be on or after start date.')
        return
      }
      ;(S(''), d(f))
    }
  return (
    <form className={'sd-filter-panel'} onSubmit={V}>
      <div className={'sd-filter-grid'}>
        <label>
          <span>{'National Stockist'}</span>
          <select
            name={'nationalStockistId'}
            value={f.nationalStockistId}
            onChange={E}
          >
            <option value={''}>{'Select National Stockist'}</option>
            {w.map((B) => (
              <option value={B.id} key={B.id}>
                {B.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{'Country'}</span>
          <select name={'country'} value={f.country} onChange={E}>
            <option value={''}>{'Select Country'}</option>
            {M.map((B) => (
              <option value={B.code} key={B.code}>
                {B.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{'State'}</span>
          <select
            name={'state'}
            value={f.state}
            onChange={E}
            disabled={!f.country}
          >
            <option value={''}>{'Select State'}</option>
            {v.map((B) => (
              <option value={B.code} key={B.code}>
                {B.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{'City'}</span>
          <select name={'city'} value={f.city} onChange={E} disabled={!f.state}>
            <option value={''}>{'Select City'}</option>
            {(y[f.state] || []).map((B) => (
              <option value={B} key={B}>
                {B}
              </option>
            ))}
          </select>
        </label>
        {view === 'kyc' ? (
          <label>
            <span>{'KYC Status'}</span>
            <select name={'kyc'} value={f.kyc} onChange={E}>
              <option value={'pending'}>{'Pending KYC'}</option>
              <option value={'verified'}>{'Verified KYC'}</option>
              <option value={'rejected'}>{'Rejected KYC'}</option>
              <option value={'all'}>{'All KYC'}</option>
            </select>
          </label>
        ) : (
          <label>
            <span>{'Status'}</span>
            <select
              name={'status'}
              value={f.status}
              onChange={E}
              disabled={view === 'deleted'}
            >
              {view === 'deleted' ? (
                <option value={'deleted'}>{'Deleted'}</option>
              ) : (
                <>
                  <option value={'all'}>{'All Statuses'}</option>
                  <option value={'active'}>{'Active'}</option>
                  <option value={'inactive'}>{'Inactive'}</option>
                </>
              )}
            </select>
          </label>
        )}
        <label>
          <span>{'From date'}</span>
          <input
            aria-label={'From date'}
            type={'date'}
            name={'fromDate'}
            value={f.fromDate}
            onChange={E}
            max={f.toDate || void 0}
          />
        </label>
        <label>
          <span>{'To date'}</span>
          <input
            aria-label={'To date'}
            type={'date'}
            name={'toDate'}
            value={f.toDate}
            onChange={E}
            min={f.fromDate || void 0}
          />
        </label>
        <label className={'sd-filter-search'}>
          <span>{'Search'}</span>
          <input
            name={'search'}
            value={f.search}
            onChange={E}
            placeholder={'Name, business, mobile or email…'}
          />
        </label>
      </div>
      <div className={'sd-filter-bottom'}>
        <span role={'status'}>
          {j || (w.length ? '' : 'No National Stockists added yet.')}
        </span>
        <div>
          <button
            type={'button'}
            className={'sd-cancel'}
            onClick={() => {
              ;(x(k), S(''), d(k))
            }}
          >
            {'Reset'}
          </button>
          <button
            type={'button'}
            className={'sd-refresh'}
            aria-label={'Refresh Super Distributors'}
            onClick={s}
          >
            <RefreshCw size={17} />
          </button>
          <button type={'submit'} className={'sd-submit'} disabled={h}>
            <Search size={17} />
            {'Search'}
          </button>
        </div>
      </div>
    </form>
  )
}

const distributorCsvColumns = [
  'fullName',
  'businessName',
  'email',
  'mobile',
  'country',
  'state',
  'city',
  'fullAddress',
  'pinCode',
]

function DistributorCsvActions({ view, filters, refresh, reportError }) {
  const input = React.useRef(null)
  const [working, setWorking] = React.useState(false)
  async function exportRecords() {
    setWorking(true)
    try {
      const records = []
      let page = 1
      do {
        const params = new URLSearchParams({ ...filters, page })
        const result = await distributorRequest('?' + params.toString())
        records.push(...result.records)
        if (!result.records.length || records.length >= result.total) break
        page++
      } while (page < 1000)
      downloadCsv('super-distributors.csv', distributorCsvColumns, records)
    } catch (error) {
      reportError(error.message)
    } finally {
      setWorking(false)
    }
  }

  async function importRecords(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setWorking(true)
    try {
      if (file.size > 500000) throw new Error('Use a CSV file up to 500 KB.')
      const records = readCsv(await file.text())
      if (
        !records.length ||
        records.length > 100 ||
        records.some(({ fullName }) => !fullName)
      ) {
        throw new Error(
          'Include between 1 and 100 records with a fullName column.',
        )
      }
      await sendJson('/api/v1/admin/super-distributors', {
        action: 'import',
        records,
      })
      refresh()
    } catch (error) {
      reportError(error.message)
    } finally {
      setWorking(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="sd-static-action"
        disabled={working}
        onClick={exportRecords}
      >
        <Download size={16} />
        Export CSV
      </button>
      {view !== 'deleted' && view !== 'kyc' && (
        <>
          <button
            type="button"
            className="sd-static-action"
            onClick={() =>
              downloadCsv(
                'super-distributors-sample.csv',
                distributorCsvColumns,
                [],
              )
            }
          >
            <FileText size={16} />
            Import CSV Sample
          </button>
          <button
            type="button"
            className="sd-static-action"
            disabled={working}
            onClick={() => input.current.click()}
          >
            <CloudUpload size={16} />
            Import CSV
          </button>
          <input
            hidden
            ref={input}
            type="file"
            accept=".csv,text/csv"
            aria-label="Import distributor CSV"
            onChange={importRecords}
          />
        </>
      )}
    </>
  )
}

function DistributorList({ view, title }) {
  const r = useLocation(),
    navigate = useNavigate(),
    d = view === 'active',
    h = view === 'deleted',
    s = view === 'kyc',
    [k, f] = React.useState(''),
    [x, M] = React.useState(''),
    [p, v] = React.useState(1),
    [m, y] = React.useState(d ? 'active' : h ? 'deleted' : 'all'),
    [kycFilter, setKycFilter] = React.useState(s ? 'pending' : ''),
    [L, w] = React.useState([]),
    [z, j] = React.useState(0),
    [S, E] = React.useState({
      total: 0,
      active: 0,
      pendingKyc: 0,
      deleted: 0,
    }),
    [V, B] = React.useState(!0),
    [P, J] = React.useState(''),
    [selectedId, setSelectedId] = React.useState(null),
    [$, te] = React.useState(0),
    [ze, xe] = React.useState({}),
    [K, oe] = React.useState(null),
    [Ce, re] = React.useState(''),
    Q = async (_, de) => {
      if (!(
        de === 'delete' &&
        !window.confirm(
          'Delete ' +
            _.fullName +
            '? You can restore this record from Deleted Super Distributer.',
        )
      )) {
        re(_.id)
        f('')
        try {
          const pe = await (
            await fetch('/api/v1/admin/auth/session', {
              credentials: 'same-origin',
            })
          ).json()
          await distributorRequest('?id=' + _.id, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': pe.csrf,
            },
            body: JSON.stringify({
              action: de,
              status: _.status === 'active' ? 'inactive' : 'active',
            }),
          })
          const messages = {
            status: _.status === 'active' ? _.fullName + ' disabled.' : _.fullName + ' enabled.',
            approve: _.fullName + ' KYC approved.',
            reject: _.fullName + ' KYC rejected.',
            delete: _.fullName + ' moved to Deleted Super Distributer.',
            restore: _.fullName + ' restored to Active Super Distributer.',
          }
          f(messages[de] || 'Distributor updated.')
          te((Xe) => Xe + 1)
        } catch (pe) {
          J(pe.message)
        } finally {
          re('')
        }
      }
    }
  ;(React.useEffect(() => {
    ;(y(d ? 'active' : h ? 'deleted' : 'all'),
      setKycFilter(s ? 'pending' : ''),
      M(''),
      xe({}),
      f(''),
      v(1))
  }, [r.pathname, d, h, s]),
    React.useEffect(() => {
      let _ = !1
      const params = new URLSearchParams({
        ...ze,
        page: String(p),
        search: x,
        status: m,
        ...(kycFilter ? { kyc: kycFilter } : {}),
      })
      return (
        B(!0),
        J(''),
        distributorRequest('?' + params.toString())
          .then((de) => {
            _ || (w(de.records), j(de.total), E(de.stats))
          })
          .catch((de) => {
            _ || J(de.message)
          })
          .finally(() => {
            _ || B(!1)
          }),
        () => {
          _ = !0
        }
      )
    }, [x, p, m, kycFilter, $, ze]))
  const emptyConfig = h
    ? {
        icon: Trash2,
        heading: 'No deleted Super Distributors',
        body: 'Deleted Super Distributors appear here and can be restored anytime.',
        ctaLabel: 'All Super Distributer',
        ctaTo: '/admin/super-distributers',
      }
    : s
      ? {
          icon: ShieldCheck,
          heading: 'No KYC records found',
          body: 'Super Distributors matching the selected KYC status will appear here for document verification.',
          ctaLabel: 'Add Super Distributor',
          ctaTo: '/admin/create-super-distributer',
        }
      : d
        ? {
            icon: ShieldCheck,
            heading: 'No active Super Distributors',
            body: 'Active Super Distributors appear here when enabled. View All Distributors or add a new partner.',
            ctaLabel: 'Add Super Distributor',
            ctaTo: '/admin/create-super-distributer',
          }
        : {
            icon: Users,
            heading: 'Your network starts here',
            body: 'Add your first Super Distributor to start building your network.',
            ctaLabel: 'Add Super Distributor',
            ctaTo: '/admin/create-super-distributer',
          }
  const activeBanner = k || r.state?.message
  return (
    <div className={'sd-page'}>
      <div className={'sd-page-title'}>
        <div>
          <h1>{title}</h1>
        </div>
        <div className={'sd-header-actions'}>
          <DistributorCsvActions
            view={view}
            filters={{
              ...ze,
              search: x,
              status: m,
              ...(kycFilter && { kyc: kycFilter }),
            }}
            refresh={() => te((revision) => revision + 1)}
            reportError={J}
          />
          {h ? (
            <Link className={'sd-submit'} to={'/admin/super-distributers'}>
              <Users size={18} />
              {'All Super Distributer'}
              <ArrowUpRight size={17} />
            </Link>
          ) : (
            <Link className={'sd-submit'} to={'/admin/create-super-distributer'}>
              <UserPlus size={18} />
              {'Add Super Distributor'}
              <ArrowUpRight size={17} />
            </Link>
          )}
        </div>
      </div>
      {activeBanner && (
        <div className={'sd-success'} role={'status'}>
          <CircleCheck size={19} />
          {activeBanner}
        </div>
      )}
      <div className={'sd-list-stats'}>
        {[
          ['all', '/admin/super-distributers', Users, 'Total Super Distrubuter', S.total],
          ['active', '/admin/active-super-distributers', ShieldCheck, 'Active Distrubuter', S.active],
          ['kyc', '/admin/super-distributer-kyc', FileText, 'KYC pending', S.pendingKyc],
          ['deleted', '/admin/deleted-super-distributers', Trash2, 'Deleted Super Distrubuter', S.deleted ?? 0],
        ].map(([statView, targetPath, IconComp, label, count]) => (
          <div
            key={label}
            role={'button'}
            tabIndex={0}
            onClick={() => navigate(targetPath)}
            onKeyDown={(evt) => {
              if (evt.key === 'Enter' || evt.key === ' ') {
                evt.preventDefault()
                navigate(targetPath)
              }
            }}
            style={{
              cursor: 'pointer',
              ...(view === statView ? { borderColor: 'var(--sd-gold)', boxShadow: '0 0 0 2px #0c53d81a' } : {}),
            }}
          >
            <span>{React.createElement(IconComp, { size: 22 })}</span>
            <div>
              <small>{label}</small>
              <strong>{V ? '—' : count}</strong>
            </div>
          </div>
        ))}
      </div>
      <section className={'sd-list-panel'}>
        <DistributorFilters
          view={view}
          initialStatus={d ? 'active' : h ? 'deleted' : 'all'}
          initialKyc={s ? 'pending' : ''}
          loading={V}
          onRefresh={() => te((_) => _ + 1)}
          onApply={(_) => {
            const { search: de, status: pe, kyc: kycVal = '', ...Xe } = _
            ;(M(de), y(pe), setKycFilter(kycVal), xe(Xe), v(1), te((Ht) => Ht + 1))
          }}
        />
        {P ? (
          <div className={'sd-list-empty'}>
            <CircleAlert size={32} />
            <h2>{'Unable to load your network'}</h2>
            <p role={'alert'}>{P}</p>
            <button
              type={'button'}
              className={'sd-cancel'}
              onClick={() => te((_) => _ + 1)}
            >
              {'Try again'}
            </button>
          </div>
        ) : (
          <div className={'sd-table-scroll'}>
            <table className={'sd-table'}>
              <thead>
                <tr>
                  <th>{'Super Distributor'}</th>
                  <th>{'Number'}</th>
                  <th>{'City'}</th>
                  <th>{s ? 'KYC Documents' : 'Available Keys'}</th>
                  <th>{s ? 'KYC Status' : 'Status / KYC'}</th>
                  <th>{'Joined'}</th>
                  <th>{'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {V ? (
                  <tr>
                    <td colSpan={7}>
                      <div className={'sd-list-empty'} role={'status'}>
                        <LoaderCircle className={'sd-spin'} size={30} />
                        <p>{'Loading your partners…'}</p>
                      </div>
                    </td>
                  </tr>
                ) : L.length ? (
                  L.map((_) => {
                    const uploadedCount = distributorDocuments.filter(
                      ([docKey]) => Boolean(_.documents?.[docKey]),
                    ).length
                    const kycStatus = _.kycStatus || 'pending'
                    const kycTone =
                      kycStatus === 'verified'
                        ? 'active'
                        : kycStatus === 'rejected'
                          ? 'deleted'
                          : 'inactive'
                    return (
                    <tr key={_.id}>
                      <td data-label={'Super Distributor'}>
                        <button
                          type={'button'}
                          className={'sd-partner-name'}
                          onClick={() => setSelectedId(_.id)}
                        >
                          <span className={'sd-list-avatar'}>
                            {_.hasPhoto ? (
                              <img
                                src={profilePhotoUrl(_.id, _.photoVersion)}
                                alt={_.fullName}
                              />
                            ) : (
                              MR(_.fullName)
                            )}
                          </span>
                          <span>
                            <strong>{_.fullName}</strong>
                            <small>{_.businessName || '—'}</small>
                            <em>{_.code}</em>
                          </span>
                        </button>
                      </td>
                      <td data-label={'Number'}>
                        <strong>{_.mobile}</strong>
                      </td>
                      <td data-label={'City'}>
                        <strong>{_.city}</strong>
                      </td>
                      <td data-label={s ? 'KYC Documents' : 'Available Keys'}>
                        {s ? (
                          <>
                            <span className={'sd-doc-count'}>
                              {uploadedCount} / {distributorDocuments.length} docs
                            </span>
                            <small>
                              {[
                                _.aadhaarMasked && 'Aadhaar',
                                _.panMasked && 'PAN',
                                _.gstNo && 'GST',
                              ]
                                .filter(Boolean)
                                .join(' · ') || 'No ID numbers'}
                            </small>
                          </>
                        ) : (
                          <span className={'sd-doc-count'}>
                            {_.availableKeys ?? 0}
                          </span>
                        )}
                      </td>
                      <td data-label={s ? 'KYC Status' : 'Status / KYC'}>
                        {s ? (
                          <>
                            <span className={'sd-status ' + kycTone}>
                              {kycStatus}
                            </span>
                            <small className={'sd-kyc'}>
                              {'Account: '}
                              {_.status}
                            </small>
                          </>
                        ) : (
                          <>
                            <span className={'sd-status ' + _.status}>
                              {_.status}
                            </span>
                            <small className={'sd-kyc'}>
                              {'KYC: '}
                              {kycStatus}
                            </small>
                          </>
                        )}
                      </td>
                      <td data-label={'Joined'}>
                        <small>
                          {new Intl.DateTimeFormat('en-IN', {
                            dateStyle: 'medium',
                            timeZone: 'Asia/Kolkata',
                          }).format(new Date(_.createdAt))}
                        </small>
                      </td>
                      <td data-label={'Actions'}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}>
                          {s && (
                            <>
                              <button
                                type={'button'}
                                className={'sd-view'}
                                title={'View KYC Documents'}
                                aria-label={'View KYC documents for ' + _.fullName}
                                onClick={() => setSelectedId(_.id)}
                              >
                                <Eye size={15} />
                              </button>
                              {kycStatus !== 'verified' && (
                                <button
                                  type={'button'}
                                  className={'sd-static-action'}
                                  style={{ padding: '6px 10px' }}
                                  disabled={Ce === _.id}
                                  onClick={() => Q(_, 'approve')}
                                >
                                  <ShieldCheck size={14} />
                                  {'Approve'}
                                </button>
                              )}
                              {kycStatus !== 'rejected' && (
                                <button
                                  type={'button'}
                                  className={'sd-static-action'}
                                  style={{ padding: '6px 10px', color: '#c54c4c', borderColor: '#efc4be' }}
                                  disabled={Ce === _.id}
                                  onClick={() => Q(_, 'reject')}
                                >
                                  <X size={14} />
                                  {'Reject'}
                                </button>
                              )}
                            </>
                          )}
                          {h && (
                            <button
                              type={'button'}
                              className={'sd-static-action'}
                              style={{ padding: '6px 10px' }}
                              disabled={Ce === _.id}
                              onClick={() => Q(_, 'restore')}
                            >
                              <RotateCcw size={14} />
                              {'Restore'}
                            </button>
                          )}
                          <DistributorRowActions
                            item={_}
                            onView={setSelectedId}
                            onAction={Q}
                            onInfo={oe}
                            busy={Ce === _.id}
                          />
                        </div>
                      </td>
                    </tr>
                  )})
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <div className={'sd-list-empty'}>
                        {React.createElement(emptyConfig.icon, { size: 35 })}
                        <h2>
                          {x
                            ? 'No matching partners'
                            : emptyConfig.heading}
                        </h2>
                        <p>
                          {x
                            ? 'Try a different name, mobile number or email.'
                            : emptyConfig.body}
                        </p>
                        {!x && (
                          <Link
                            className={'sd-submit'}
                            to={emptyConfig.ctaTo}
                          >
                            <UserPlus size={17} />
                            {emptyConfig.ctaLabel}
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <footer className={'sd-list-footer'}>
          <span>
            {z} {z === 1 ? 'partner' : 'partners'}
            {' · Page '}
            {p}
            {' of '}
            {Math.max(1, Math.ceil(z / 20))}
          </span>
          <div>
            <button
              type={'button'}
              disabled={p === 1 || V}
              onClick={() => v((_) => _ - 1)}
              aria-label={'Previous page'}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type={'button'}
              disabled={p * 20 >= z || V}
              onClick={() => v((_) => _ + 1)}
              aria-label={'Next page'}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </footer>
      </section>
      {K && <DistributorDetailsSection info={K} onClose={() => oe(null)} />}
      {selectedId && <DistributorDetails id={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  )
}

export { DistributorList }
