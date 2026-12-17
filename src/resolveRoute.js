import { publicRoutes } from './publicRoutes.js'

const aliases = {
  '/index': '/',
  '/index.php': '/',
  '/blog.php': '/blog',
  '/contact-me': '/contact-us',
  '/terms-conditions': '/terms-and-conditions',
}

export async function resolveRoute(pathname) {
  const requested = pathname.replace(/\/+$/, '') || '/'
  const path = aliases[requested] ?? requested
  const sitemap = path === '/sitemap'
  const route = publicRoutes[path] ?? {
    ...publicRoutes['/'],
    load: sitemap ? () => import('./pages/Sitemap.jsx') : () => import('./pages/NotFound.jsx'),
    title: (sitemap ? 'Sitemap' : 'Page Not Found') + ' | Mobile EMI Locker',
  }
  const { default: Page } = await route.load()
  return { ...route, path, Page }
}
