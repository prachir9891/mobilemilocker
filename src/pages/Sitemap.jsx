import { useSiteData } from '../context/SiteDataContext.jsx'

export const sitemapLinks = [
  ['Home', '/'],
  ['Mobile EMI Locker', '/mobile-emi-locker-app-development'],
  ['Pricing', '/pricing'],
  ['Frequently Asked Questions', '/faqs'],
  ['About Us', '/about-us'],
  ['Mission & Vision', '/mission-vision'],
  ['Contact Us', '/contact-us'],
  ['Portfolio', '/premium-clients'],
  ['Business Case Studies', '/business-case-studies'],
  ['Blog', '/blog'],
  ['Privacy Policy', '/privacy-policy'],
  ['Terms & Conditions', '/terms-and-conditions'],
  ['Acceptable Use Policy', '/acceptable-use-policy'],
  ['Disclaimer', '/disclaimer'],
]

export default function Sitemap() {
  const { pages } = useSiteData()
  const dbLinks = pages
    .filter((p) => p.slug && p.name)
    .map((p) => [p.name, p.slug.startsWith('/') ? p.slug : '/' + p.slug])
  const seen = new Set()
  const mergedLinks = [...dbLinks, ...sitemapLinks].filter(([, href]) => {
    const clean = href === '/' ? '/' : href.replace(/\/+$/, '')
    if (seen.has(clean)) return false
    seen.add(clean)
    return true
  })

  return (
    <main className="page-panel">
      <h1 className="mb-4">Sitemap</h1>
      <ul className="row row-cols-1 row-cols-md-2 gy-3 list-unstyled">
        {mergedLinks.map(([label, href]) => (
          <li key={href}>
            <a href={href}>{label}</a>
          </li>
        ))}
      </ul>
    </main>
  )
}
