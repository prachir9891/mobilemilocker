import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const SiteDataContext = createContext(null)

const normalizeSlug = (value) => {
  const raw = String(value || '').trim().replace(/\/+$/, '')
  return raw ? (raw.startsWith('/') ? raw : '/' + raw) : '/'
}

export function parseLines(value) {
  return String(value || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function parsePipedLines(value) {
  return parseLines(value).map((line) => line.split('|').map((part) => part.trim()))
}

export function SiteDataProvider({ routePath = '/', routeTitle = '', children }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const trackedPath = useRef('')

  const reload = useCallback(() => setRevision((v) => v + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetch('/api/site/bootstrap', { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json().catch(() => ({}))
        if (!response.ok) {
          throw new Error(body.error || 'Could not load website content.')
        }
        return body
      })
      .then((payload) => {
        setData(payload)
        setError('')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Could not load website content.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [revision])

  useEffect(() => {
    const currentPath = normalizeSlug(routePath || window.location.pathname)
    if (trackedPath.current === currentPath) return
    trackedPath.current = currentPath
    fetch('/api/site/traffic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: currentPath, title: routeTitle || document.title }),
    }).catch(() => {})
  }, [routePath, routeTitle])

  const value = useMemo(() => {
    const settings = data?.settings || {}
    const pages = Array.isArray(data?.pages) ? data.pages : []
    const sections = Array.isArray(data?.sections) ? data.sections : []
    const blogs = Array.isArray(data?.blogs) ? data.blogs : []
    const categories = Array.isArray(data?.categories) ? data.categories : []
    const tags = Array.isArray(data?.tags) ? data.tags : []
    const faqs = Array.isArray(data?.faqs) ? data.faqs : []
    const faqSeo = data?.faqSeo || {}
    const casestudies = Array.isArray(data?.casestudies) ? data.casestudies : []
    const pricingPlans = Array.isArray(data?.pricingPlans) ? data.pricingPlans : []
    const products = Array.isArray(data?.products) ? data.products : []
    const services = Array.isArray(data?.services) ? data.services : []
    const clients = Array.isArray(data?.clients) ? data.clients : []
    const videos = Array.isArray(data?.videos) ? data.videos : []
    const headerMenu = Array.isArray(data?.headerMenu) ? data.headerMenu : []
    const footerMenu = Array.isArray(data?.footerMenu) ? data.footerMenu : []
    const layouts = Array.isArray(data?.layouts) ? data.layouts : []
    const notifications = Array.isArray(data?.notifications) ? data.notifications : []

    const isLayoutEnabled = (slug) => {
      const match = layouts.find((item) => item.slug === slug)
      return !match || String(match.status || 'Active').toLowerCase() !== 'inactive'
    }

    const getSetting = (key, fallback = '') => {
      const val = settings[key]
      return val !== undefined && val !== null && val !== '' ? val : fallback
    }

    const getPage = (slug) => {
      const target = normalizeSlug(slug)
      return pages.find((page) => normalizeSlug(page.slug) === target) || null
    }

    const getSection = (sectionKey) =>
      sections.find((sec) => sec.sectionKey === sectionKey || sec.slug === sectionKey) || null

    const getService = (slugOrId) =>
      services.find(
        (svc) => svc.slug === slugOrId || svc.sectionId === slugOrId || svc.id === slugOrId,
      ) || null

    const openDetail = (detail) => {
      if (detail?.blogSlug) {
        fetch('/api/site/blogs/' + encodeURIComponent(detail.blogSlug) + '/click', {
          method: 'POST',
        }).catch(() => {})
      }
      window.dispatchEvent(new CustomEvent('site:open-detail', { detail }))
    }

    return {
      data,
      loading,
      error,
      reload,
      settings,
      headerMenu,
      footerMenu,
      pages,
      blogs,
      categories,
      tags,
      faqs,
      faqSeo,
      casestudies,
      pricingPlans,
      products,
      services,
      sections,
      clients,
      videos,
      layouts,
      notifications,
      isLayoutEnabled,
      getSetting,
      getPage,
      getSection,
      getService,
      openDetail,
    }
  }, [data, loading, error, reload])

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
}

export function useSiteData() {
  return useContext(SiteDataContext)
}

