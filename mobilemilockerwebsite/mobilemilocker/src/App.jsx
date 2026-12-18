import { useEffect, useLayoutEffect, useState } from 'react'
import Header from './components/layout/Header.jsx'
import Footer from './components/layout/Footer.jsx'
import DetailDialog from './components/DetailDialog.jsx'
import { SiteDataProvider, useSiteData } from './context/SiteDataContext.jsx'
import { useInterface } from './useInterface.js'
import './styles/app.css'

function AppShell({ route, overlay, setOverlay, detail, setDetail }) {
  const { Page } = route
  const { getPage, getSetting, faqSeo } = useSiteData()

  useLayoutEffect(() => {
    const dbPage = getPage(route.path)
    const isFaqPage = route.path === '/faqs'
    const nextTitle =
      (isFaqPage && faqSeo?.title) ||
      dbPage?.metaTitle ||
      route.title ||
      getSetting('siteName', 'Mobile EMI Locker')
    const nextDescription =
      (isFaqPage && faqSeo?.description) ||
      dbPage?.metaDescription ||
      route.description ||
      getSetting('metaDescription', '')

    document.title = nextTitle
    document.body.className = route.bodyClass
    const metaDesc = document.querySelector('meta[name=description]')
    if (metaDesc && nextDescription) metaDesc.content = nextDescription

    const canonicalHref = (isFaqPage && faqSeo?.canonical) || dbPage?.canonical
    if (canonicalHref) {
      let canonical = document.querySelector('link[rel=canonical]')
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = canonicalHref
    }
  }, [route.path, route.title, route.bodyClass, route.description, getPage, getSetting, faqSeo])

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (hash) {
      const element = document.getElementById(hash)
      window.addEventListener('load', () => element?.scrollIntoView(), { once: true })
      if (document.readyState === 'complete') requestAnimationFrame(() => element?.scrollIntoView())
    }
  }, [route.path])

  useInterface(overlay, setOverlay, setDetail)

  return (
    <>
      {route.styles.map((url) => (
        <link rel="stylesheet" href={url} key={url} />
      ))}
      <Header />
      <Page />
      <Footer />
      <DetailDialog detail={detail} close={() => setOverlay('')} />
      {overlay && (
        <div
          className={(overlay === 'card-detail' ? 'modal' : 'offcanvas') + '-backdrop fade show'}
          data-close-overlay
        />
      )}
    </>
  )
}

export default function App({ route }) {
  const [overlay, setOverlay] = useState('')
  const [detail, setDetail] = useState(null)

  return (
    <SiteDataProvider routePath={route.path} routeTitle={route.title}>
      <AppShell
        route={route}
        overlay={overlay}
        setOverlay={setOverlay}
        detail={detail}
        setDetail={setDetail}
      />
    </SiteDataProvider>
  )
}
