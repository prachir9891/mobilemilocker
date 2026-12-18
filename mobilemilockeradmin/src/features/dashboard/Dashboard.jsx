import { Link } from 'react-router-dom'
import { retiredSupportPaths } from '../../app/workspaceNavigation.js'
import { Icon } from '../../shared/components.jsx'
import { AnalyticsPeriod } from './AnalyticsPeriod.jsx'
import {
  formatMetric,
  reportUrl,
  useAnalyticsPeriod,
  useDashboardData,
} from './analytics.js'

const publicWebsite = 'https://mobileemilocker.com'
const websitePaths = ['/', '/pricing', '/contact-us', '/about-us', '/blog']
const websiteSources = ['Google', 'Facebook', 'LinkedIn']
const hiddenTopPagePaths = new Set([
  '/admin/add-admin',
  '/admin/admin-list',
  '/admin/analytics/views',
  '/admin/analytics/visits',
  '/admin/blogs',
  '/admin/inquiries',
  '/admin/pages',
  ...retiredSupportPaths,
])

function includeUnrecordedRows(rows, field, labels) {
  const recorded = new Set(rows.map((row) => row[field]))
  return [
    ...rows,
    ...labels
      .filter((label) => !recorded.has(label))
      .map((label) => ({ [field]: label, views: 0 })),
  ]
}

function TopPageRow({ path, views }) {
  const content = (
    <>
      <span>{path}</span>
      <b>{formatMetric(views)} views</b>
    </>
  )
  const className = 'web-data-row web-data-link'

  if (path !== '/' && websitePaths.includes(path)) {
    return (
      <a
        className={className}
        href={publicWebsite + path}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </a>
    )
  }

  return (
    <Link className={className} to={path}>
      {content}
    </Link>
  )
}

function MetricCard({ label, count, description, to, order }) {
  return (
    <Link
      className="web-metric web-metric-link"
      to={to}
      style={{ '--order': order }}
      aria-label={'Open ' + label}
    >
      <span className="web-metric-label">{label}</span>
      <strong>{formatMetric(count)}</strong>
      <small>{description}</small>
      <span className="web-metric-arrow" aria-hidden="true">
        <Icon name="ArrowUpRight" size={20} />
      </span>
    </Link>
  )
}

function TrafficChart({ daily, max }) {
  return (
    <>
      <div
        className="web-chart"
        role="img"
        aria-label="Daily website page views"
      >
        {daily.map(({ date, views, clicks }) => (
          <div
            key={date}
            title={date + ': ' + views + ' views, ' + clicks + ' clicks'}
          >
            <span
              style={{
                height: (views ? Math.max(2, (views / max) * 150) : 0) + 'px',
              }}
            />
          </div>
        ))}
      </div>
      {daily.length > 0 && (
        <div className="web-chart-axis">
          <span>{daily[0].date}</span>
          <span>{daily.at(-1).date}</span>
        </div>
      )}
    </>
  )
}

export function WebsiteDashboard() {
  const [days, changeDays] = useAnalyticsPeriod()
  const { data, error, loading, refresh } = useDashboardData(days)
  const counts = data?.counts || {}
  const totals = data?.totals || {}
  const daily = data?.daily || []
  const topPages = data
    ? includeUnrecordedRows(
        data.topPages.filter(({ path }) => !hiddenTopPagePaths.has(path)),
        'path',
        websitePaths,
      )
    : []
  const sources = data
    ? includeUnrecordedRows(
        data.sources.filter(({ source }) => source !== 'Direct'),
        'source',
        websiteSources,
      )
    : []
  const maxViews = Math.max(1, ...daily.map(({ views }) => views))
  const cards = [
    [
      'Published Pages',
      counts.pages,
      'Published website pages',
      '/admin/pages',
    ],
    ['Inquiries', counts.inquiries, 'Inquiry records', '/admin/inquiries'],
    ['Visits', totals.visits, 'Workspace visits', reportUrl('visits', days)],
    [
      'Page Views',
      totals.views,
      'Workspace page views',
      reportUrl('views', days),
    ],
    [
      'Website Clicks',
      totals.clicks,
      'Workspace link and button clicks',
      reportUrl('clicks', days),
    ],
    [
      'Search Impressions',
      totals.searchImpressions,
      'Recorded search impressions',
      reportUrl('search-impressions', days),
    ],
    [
      'Search Clicks',
      totals.searchClicks,
      'Recorded search clicks',
      reportUrl('search-clicks', days),
    ],
    ['Blogs', counts.blogs, 'Saved blog posts', '/admin/blogs'],
  ]
  const contentLinks = [
    ['Published pages', counts.pages, '/admin/pages'],
    ['Blogs', counts.blogs, '/admin/blogs'],
    ['Case studies', counts.casestudies, '/admin/casestudies'],
    ['FAQs', counts.faqs, '/admin/faqs'],
  ]

  return (
    <div className="web-dashboard">
      <div className="web-dash-title">
        <div>
          <p>WEBSITE OVERVIEW</p>
          <h1>Dashboard</h1>
          <span>
            Your website traffic, inquiries and content at a glance.
          </span>
        </div>
        <div className="web-dash-controls">
          <AnalyticsPeriod days={days} onChange={changeDays} />
          <a
            className="btn"
            href={publicWebsite + '/'}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Website <Icon name="ArrowUpRight" size={16} />
          </a>
        </div>
      </div>
      {error && (
        <div className="notice web-dashboard-notice" role="alert">
          <span>{error}</span>
          <button type="button" className="btn secondary" onClick={refresh}>
            Retry
          </button>
        </div>
      )}
      <div className="web-metrics" aria-busy={loading}>
        {cards.map(([label, count, description, to], order) => (
          <MetricCard
            key={label}
            {...{ label, count, description, to, order }}
          />
        ))}
      </div>
      <div className="web-dash-panels">
        <section className="web-dash-panel">
          <div className="web-panel-title">
            <h2>
              <Link to={reportUrl('views', days)}>Traffic overview</Link>
            </h2>
            <span>Page views · IST</span>
          </div>
          <TrafficChart daily={daily} max={maxViews} />
          {data && !totals.views && (
            <p className="web-muted">
              No page views recorded in this period yet.
            </p>
          )}
        </section>
        <section className="web-dash-panel">
          <h2>Content overview</h2>
          {contentLinks.map(([label, count, path]) => (
            <Link className="web-data-row web-data-link" to={path} key={label}>
              <span>{label}</span>
              <b>{formatMetric(count)}</b>
            </Link>
          ))}
        </section>
      </div>
      <div className="web-dash-panels">
        <section className="web-dash-panel">
          <h2>
            <Link to={reportUrl('views', days)}>Top pages</Link>
          </h2>
          {topPages.map(({ path, views }) => (
            <TopPageRow path={path} views={views} key={path} />
          ))}
          {!topPages.length && (
            <p className="web-muted">
              Visited website pages will appear here.
            </p>
          )}
        </section>
        <section className="web-dash-panel">
          <h2>
            <Link to={reportUrl('visits', days)}>Traffic sources</Link>
          </h2>
          {sources.map(({ source, views }) => (
            <Link
              className="web-data-row web-data-link"
              to={reportUrl('visits', days)}
              key={source}
            >
              <span>{source}</span>
              <b>{formatMetric(views)} views</b>
            </Link>
          ))}
          {!sources.length && (
            <p className="web-muted">Navigation sources will appear here.</p>
          )}
        </section>
      </div>
    </div>
  )
}
