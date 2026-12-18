import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { defaultSiteData } from '../data/defaultSiteData.js'

const SiteDataContext = createContext(null)

export const apiBase = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export function siteApiUrl(path) {
  if (!apiBase || /^https?:\/\//i.test(path)) return path
  return apiBase + (path.startsWith('/') ? path : '/' + path)
}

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
    fetch(siteApiUrl('/api/site/bootstrap'), { signal: controller.signal })
      .then(async (response) => {
        const text = await response.text()
        let body = null
        try {
          body = text ? JSON.parse(text) : null
        } catch {
          throw new Error('UNREACHABLE_API')
        }
        if (!response.ok || !body || typeof body !== 'object') {
          throw new Error(body?.error || 'UNREACHABLE_API')
        }
        return body
      })
      .then((payload) => {
        setData(payload)
        setError('')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setData(defaultSiteData)
          setError('')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [revision])

  useEffect(() => {
    const currentPath = normalizeSlug(routePath || window.location.pathname)
    if (trackedPath.current === currentPath || data?.fallback) return
    trackedPath.current = currentPath
    fetch(siteApiUrl('/api/site/traffic'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: currentPath, title: routeTitle || document.title }),
    }).catch(() => {})
  }, [routePath, routeTitle, data?.fallback])

  const value = useMemo(() => {
    const source = data || defaultSiteData
    const settings = source?.settings || {}
    const pages = Array.isArray(source?.pages) ? source.pages : []
    const sections = Array.isArray(source?.sections) ? source.sections : []
    const blogs = Array.isArray(source?.blogs) ? source.blogs : []
    const categories = Array.isArray(source?.categories) ? source.categories : []
    const tags = Array.isArray(source?.tags) ? source.tags : []
    const faqs = Array.isArray(source?.faqs) ? source.faqs : []
    const faqSeo = source?.faqSeo || {}
    const casestudies = Array.isArray(source?.casestudies) ? source.casestudies : []
    const pricingPlans = Array.isArray(source?.pricingPlans) ? source.pricingPlans : []
    const products = Array.isArray(source?.products) ? source.products : []
    const services = Array.isArray(source?.services) ? source.services : []
    const clients = Array.isArray(source?.clients) ? source.clients : []
    const videos = Array.isArray(source?.videos) ? source.videos : []
    const headerMenu = Array.isArray(source?.headerMenu) ? source.headerMenu : []
    const footerMenu = Array.isArray(source?.footerMenu) ? source.footerMenu : []
    const layouts = Array.isArray(source?.layouts) ? source.layouts : []
    const notifications = Array.isArray(source?.notifications) ? source.notifications : []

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
      if (detail?.blogSlug && !source?.fallback) {
        fetch(siteApiUrl('/api/site/blogs/' + encodeURIComponent(detail.blogSlug) + '/click'), {
          method: 'POST',
        }).catch(() => {})
      }
      window.dispatchEvent(new CustomEvent('site:open-detail', { detail }))
    }

    return {
      data: source,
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
