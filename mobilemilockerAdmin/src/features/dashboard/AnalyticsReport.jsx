import { useState } from 'react'
import { Link } from 'react-router-dom'
import { retiredSupportPaths } from '../../app/workspaceNavigation.js'
import { sendJson } from '../../shared/api.js'
import { downloadCsv } from '../../shared/csv.js'
import { Button, Field, Icon, Panel } from '../../shared/components.jsx'
import { AnalyticsPeriod } from './AnalyticsPeriod.jsx'
import {
  formatMetric,
  reportMetrics,
  reportUrl,
  useAnalyticsPeriod,
  useDashboardData,
} from './analytics.js'

function SearchTotalsForm({ onSave }) {
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  async function save(event) {
    event.preventDefault()
    const { day, impressions, clicks } = Object.fromEntries(
      new FormData(event.currentTarget),
    )
    setSaving(true)
    setNotice('')
    try {
      await sendJson('/api/dashboard/search', {
        day,
        impressions: Number(impressions),
        clicks: Number(clicks),
      })
      onSave()
      setNotice('Search totals saved.')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="web-report-form" onSubmit={save}>
      <h2>Record Search Console totals</h2>
      <div className="web-report-fields">
        <Field label="Date" name="day" type="date" required />
        <Field
          label="Impressions"
          name="impressions"
          type="number"
          min={0}
          step={1}
          required
        />
        <Field
          label="Clicks"
          name="clicks"
          type="number"
          min={0}
          step={1}
          required
        />
      </div>
      <Button icon="Save" disabled={saving}>
        {saving ? 'Saving…' : 'Save search totals'}
      </Button>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
    </form>
  )
}

export function AnalyticsReport({ metric }) {
  const [days, changeDays] = useAnalyticsPeriod()
  const { data, error, loading, refresh } = useDashboardData(days)
  const { title, description, field = metric } = reportMetrics[metric]
  const isSearch = field !== metric
  const rows = [...(data?.daily || [])].reverse()
  const pages = data?.topPages || []
  const sources = data?.sources || []

  return (
    <div className="web-dashboard web-report">
      <Link className="back" to={'/?days=' + days}>
        <Icon name="ArrowLeft" />
        Dashboard
      </Link>
      <div className="web-dash-title">
        <div>
          <h1>{title}</h1>
          <span>{description}</span>
        </div>
        <div className="web-dash-controls">
          <AnalyticsPeriod days={days} onChange={changeDays} />
          <Button
            type="button"
            kind="secondary"
            icon="Download"
            disabled={!data}
            onClick={() =>
              downloadCsv(
                metric + '.csv',
                ['Date', title],
                rows.map((row) => ({
                  Date: row.date,
                  [title]: row[field] ?? '',
                })),
              )
            }
          >
            Export CSV
          </Button>
        </div>
      </div>
      <nav className="web-report-navigation" aria-label="Analytics reports">
        {Object.entries(reportMetrics).map(([key, { title: name }]) => (
          <Link
            key={key}
            to={reportUrl(key, days)}
            aria-current={key === metric ? 'page' : undefined}
          >
            {name}
          </Link>
        ))}
      </nav>
      {error && (
        <div className="notice web-dashboard-notice" role="alert">
          <span>{error}</span>
          <Button type="button" kind="secondary" onClick={refresh}>
            Retry
          </Button>
        </div>
      )}
      <Panel className="web-dash-panel">
        <div className="web-panel-title" aria-busy={loading}>
          <h2>{'Daily ' + title.toLowerCase()}</h2>
          <strong>{formatMetric(data?.totals[field])}</strong>
        </div>
        {isSearch && data?.totals[field] == null && (
          <p className="web-muted">
            No search totals recorded for this period.
          </p>
        )}
        <div className="login-history-scroll">
          <table className="login-history-table web-report-table">
            <thead>
              <tr>
                <th scope="col">Date (IST)</th>
                <th scope="col">{title}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.date}>
                  <td>{row.date}</td>
                  <td>{formatMetric(row[field])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {isSearch && data?.canEditSearch && (
        <Panel className="web-dash-panel">
          <SearchTotalsForm onSave={refresh} />
        </Panel>
      )}
      {(metric === 'views' || metric === 'clicks') && pages.length > 0 && (
        <Panel className="web-dash-panel">
          <h2>Workspace pages</h2>
          {pages.map((row) => {
            const content = (
              <>
                <span>{row.path}</span>
                <b>{formatMetric(row[field])}</b>
              </>
            )
            return retiredSupportPaths.has(row.path) ? (
              <div className="web-data-row" key={row.path}>
                {content}
              </div>
            ) : (
              <Link
                className="web-data-row web-data-link"
                key={row.path}
                to={row.path}
              >
                {content}
              </Link>
            )
          })}
        </Panel>
      )}
      {metric === 'visits' && sources.length > 0 && (
        <Panel className="web-dash-panel">
          <h2>Traffic sources</h2>
          {sources.map(({ source, views }) => (
            <div className="web-data-row" key={source}>
              <span>{source}</span>
              <b>{formatMetric(views)} views</b>
            </div>
          ))}
        </Panel>
      )}
    </div>
  )
}
