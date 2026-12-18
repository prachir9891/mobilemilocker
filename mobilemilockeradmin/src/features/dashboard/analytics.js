import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { requestJson, sendJson } from '../../shared/api.js'

export const reportMetrics = {
  visits: {
    title: 'Visits',
    description: 'Public website visits in the selected period.',
  },
  views: {
    title: 'Page Views',
    description: 'Page views recorded on the public website.',
  },
  clicks: {
    title: 'Website Clicks',
    description: 'Link and button clicks recorded on the public website.',
  },
  'search-impressions': {
    title: 'Search Impressions',
    description:
      'Search Console impression totals entered by an administrator.',
    field: 'searchImpressions',
  },
  'search-clicks': {
    title: 'Search Clicks',
    description: 'Search Console click totals entered by an administrator.',
    field: 'searchClicks',
  },
}

const analyticsUpdated = 'workspace-analytics-updated'
const periods = [7, 30, 90]

export function useAnalyticsPeriod() {
  const [params, setParams] = useSearchParams()
  const requested = Number(params.get('days'))
  const days = periods.includes(requested) ? requested : 30
  const changeDays = (value) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        next.set('days', String(value))
        return next
      },
      { replace: true },
    )
  return [days, changeDays]
}

export function useDashboardData(days) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const refresh = () => setRevision((current) => current + 1)
    window.addEventListener(analyticsUpdated, refresh)
    return () => window.removeEventListener(analyticsUpdated, refresh)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    requestJson('/api/dashboard?days=' + days, { signal: controller.signal })
      .then(setData)
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [days, revision])

  return {
    data,
    error,
    loading,
    refresh: () => setRevision((current) => current + 1),
  }
}

export function useWorkspaceTraffic() {
  const { pathname } = useLocation()
  const previousPath = useRef(null)
  const source = useRef('Direct')

  useEffect(() => {
    source.current = previousPath.current ? 'Internal navigation' : 'Direct'
    previousPath.current = pathname
    void record('view')

    function record(kind) {
      return sendJson('/api/dashboard/traffic', {
        kind,
        path: pathname,
        source: source.current,
      })
        .then(() => window.dispatchEvent(new Event(analyticsUpdated)))
        .catch(() => {
          // Analytics failures should never interrupt workspace navigation.
        })
    }

    function handleClick(event) {
      const control =
        event.target instanceof Element
          ? event.target.closest('a[href], button, input[type="submit"]')
          : null
      if (
        control &&
        !control.disabled &&
        control.closest('.workspace, .sidebar, .bottomnav')
      ) {
        void record('click')
      }
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [pathname])
}

export function formatMetric(value) {
  return value == null ? '—' : Number(value).toLocaleString('en-IN')
}

export function reportUrl(metric, days) {
  return '/admin/analytics/' + metric + '?days=' + days
}
