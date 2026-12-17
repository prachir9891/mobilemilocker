export const mobileNavigation = [
  ['Dashboard', '/', 'House'],
  ['Blogs', '/admin/blogs', 'BookOpen'],
  ['Pages', '/admin/pages', 'Files'],
  ['Inquiry', '/admin/inquiries', 'MessageSquare'],
  ['Accounts', '/account', 'UserRound'],
]

export const adminNavigation = [
  [
    'Website Control',
    'Settings',
    [
      ['Page Sections', '/admin/sections'],
      ['Pricing Plans', '/admin/pricing-plans'],
      ['Trusted Clients', '/admin/clients'],
      ['Video Gallery', '/admin/videos'],
      ['Products (App Suite)', '/admin/products'],
      ['Services (Ecosystem)', '/admin/services'],
      ['Shared Layouts', '/admin/layouts'],
      ['Email Delivery', '/admin/email'],
      ['Media Library', '/admin/media'],
      ['SEO', '/admin/seo'],
      ['Settings', '/admin/settings'],
      ['Notifications', '/admin/notifications'],
    ],
  ],
  ['Dashboard', 'LayoutDashboard', [['Dashboard', '/']]],
  [
    'Analytics',
    'Gauge',
    [
      ['Visits', '/admin/analytics/visits'],
      ['Page Views', '/admin/analytics/views'],
      ['Website Clicks', '/admin/analytics/clicks'],
      ['Search Impressions', '/admin/analytics/search-impressions'],
      ['Search Clicks', '/admin/analytics/search-clicks'],
    ],
  ],
  [
    'Website Menu',
    'PanelsTopLeft',
    [
      ['Header Menu', '/admin/header-menu'],
      ['Footer Menu', '/admin/footer-menu'],
    ],
  ],
  [
    'Blogs',
    'BookOpen',
    [
      ['Category', '/admin/blog-categories'],
      ['Tag', '/admin/blog-tags'],
      ['Blog', '/admin/blogs'],
    ],
  ],
  [
    'Page Management',
    'Files',
    [
      ['Create Page', '/admin/create-page'],
      ['Page List', '/admin/pages'],
    ],
  ],
  [
    'Case Studies',
    'BriefcaseBusiness',
    [
      ['Case Studies List', '/admin/casestudies'],
      ['Create Case Study', '/admin/create-casestudy'],
    ],
  ],
  ['FAQs', 'CircleHelp', [['FAQs', '/admin/faqs']]],
  ['Inquiry', 'MessageSquare', [['Inquiry', '/admin/inquiries']]],
  [
    'Distributors',
    'Building2',
    [
      ['All Distributors', '/admin/super-distributers'],
      ['Add Super Distributor', '/admin/create-super-distributer'],
      ['Active Distributors', '/admin/active-super-distributers'],
      ['Distributor KYC', '/admin/super-distributer-kyc'],
      ['Deleted Distributors', '/admin/deleted-super-distributers'],
    ],
  ],
  [
    'Retailer Operations',
    'Smartphone',
    [
      ['Customers', '/customers'],
      ['Device setup', '/qr'],
      ['Payment history', '/payments'],
      ['Retailer KYC', '/kyc'],
      ['Credit check', '/cibil'],
      ['Buy credits', '/credits'],
    ],
  ],
  [
    'Accounts',
    'UserRound',
    [
      ['My Profile', '/account'],
      ['Change Password', '/account/change-password'],
      ['Admin Login History', '/account/login-history'],
    ],
  ],
  [
    'Staff Login',
    'ShieldCheck',
    [
      ['Admin List', '/admin/admin-list'],
      ['Add New Admin', '/admin/add-admin'],
      ['Role Permissions', '/admin/role-permissions'],
      ['Activity Logs', '/admin/activity-logs'],
    ],
  ],
]

export const retiredSupportPaths = new Set(['/support', '/videos', '/faqs'])

const sectionRoots = new Set([
  '/admin/blogs',
  '/admin/blog-tags',
  '/admin/blog-categories',
  '/admin/faqs',
  '/customers',
])

export function matchesNavigation(pathname, target) {
  return (
    pathname === target ||
    (sectionRoots.has(target) && pathname.startsWith(target + '/')) ||
    (target === '/qr' && /^\/(enroll|imei)\/|^\/tv$/.test(pathname))
  )
}
