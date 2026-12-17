const text = (key, label, options = {}) => ({
  key,
  label,
  type: 'text',
  ...options,
})
const list = (key, label, options) => ({ key, label, type: 'select', options })
const body = (key, label) => ({ key, label, type: 'textarea' })
const imageField = (key, label) => ({ key, label, type: 'image' })
const checkField = (key, label) => ({ key, label, type: 'checkbox' })
const orderField = text('displayOrder', 'Display order', { type: 'number' })
const publication = list('status', 'Status', ['Published', 'Draft', 'Archived'])
const visibility = list('status', 'Status', ['Active', 'Inactive'])
const linkFields = [
  text('name', 'Label', { required: true }),
  text('url', 'URL', { required: true }),
  text('parent', 'Group for additional links (optional)'),
  text('order', 'Display order', { type: 'number' }),
  visibility,
]

export const adminModules = {
  'header-menu': {
    title: 'Header Menu',
    name: 'menu item',
    orderable: true,
    fields: linkFields,
  },
  'footer-menu': {
    title: 'Footer Menu',
    name: 'menu item',
    orderable: true,
    fields: linkFields,
  },
  pages: {
    title: 'Page List',
    name: 'page',
    orderable: true,
    createRoute: '/admin/create-page',
    fields: [
      text('name', 'Page title', { required: true }),
      text('slug', 'Page URL', { required: true }),
      body('description', 'Content (HTML; existing layout is preserved)'),
      text('metaTitle', 'Meta title'),
      body('metaDescription', 'Meta description'),
      text('canonical', 'Canonical URL'),
      orderField,
      publication,
    ],
  },
  casestudies: {
    title: 'Case Studies List',
    name: 'case study',
    orderable: true,
    createRoute: '/admin/create-casestudy',
    fields: [
      text('name', 'Title', { required: true }),
      text('slug', 'URL', { required: true }),
      text('company', 'Company'),
      imageField('image', 'Logo / Image'),
      body('description', 'Case study'),
      orderField,
      publication,
    ],
  },
  inquiries: {
    title: 'Inquiry',
    name: 'inquiry',
    fields: [
      text('name', 'Name', { required: true }),
      text('email', 'Email address', { type: 'email' }),
      text('phone', 'Phone number', { type: 'tel' }),
      text('subject', 'Subject'),
      body('message', 'Message'),
      list('status', 'Status', ['New', 'In progress', 'Resolved']),
      body('notes', 'Internal notes'),
    ],
  },
  'admin-list': {
    title: 'Admin List',
    name: 'administrator',
    endpoint: '/api/staff',
    createRoute: '/admin/add-admin',
    fields: [
      text('name', 'Name', { required: true }),
      text('email', 'Email address', { required: true, type: 'email' }),
      text('password', 'Password', { type: 'password', createRequired: true }),
      text('role', 'Role (super-admin, staff, or an active custom role)', { required: true }),
      list('status', 'Status', ['active', 'pending', 'inactive']),
    ],
  },
  'role-permissions': {
    title: 'Role Permissions',
    name: 'role permission',
    collection: 'roles',
    fields: [
      text('name', 'Role name', { required: true }),
      body('description', 'Access description'),
      text('modules', 'Allowed modules (comma separated: pages, blogs, faqs, inquiries, media, products, services, pricing-plans, sections, clients, videos, settings, notifications, categories, tags, header-menu, footer-menu, casestudies, faq-seo, analytics, seo, roles, staff)'),
      list('scope', 'Access level', [
        'Read only',
        'Read and write',
        'Administrator',
      ]),
      visibility,
    ],
  },
  'activity-logs': {
    title: 'Activity Logs',
    endpoint: '/api/activity',
    readOnly: true,
    fields: [
      text('name', 'Administrator'),
      text('type', 'Action'),
      text('detail', 'Details'),
      text('at', 'Date and time'),
    ],
  },
}

adminModules.layouts = { title: 'Shared Layouts', name: 'layout', orderable: true, fields: [text('name', 'Layout name', { required: true }), text('slug', 'Layout key', { required: true }), body('description', 'Layout description / notes'), visibility] }
adminModules.email = { title: 'Email Delivery', name: 'email', endpoint: '/api/email', readOnly: true, fields: [text('recipient', 'Recipient'), text('subject', 'Subject'), text('state', 'Status'), text('attempts', 'Attempts'), text('last_error', 'Last error'), text('created_at', 'Created')] }

adminModules.products = {
  title: 'Products (App Suite)',
  name: 'product',
  orderable: true,
  fields: [
    text('name', 'Title', { required: true }),
    text('slug', 'Public URL', { required: true }),
    text('ribbon', 'Ribbon badge (e.g. Distributor)'),
    text('accentColor', 'Accent color (hex)'),
    imageField('image', 'Card image'),
    text('imageAlt', 'Image alt text'),
    text('ctaUrl', 'Card link URL'),
    body('description', 'Features (one per line; HTML allowed)'),
    text('metaTitle', 'Meta title'),
    body('metaDescription', 'Meta description'),
    orderField,
    publication,
  ],
}
adminModules.services = {
  title: 'Services (EMI Ecosystem)',
  name: 'service',
  orderable: true,
  fields: [
    text('name', 'Heading', { required: true }),
    text('slug', 'Section slug', { required: true }),
    text('kicker', 'Kicker label'),
    text('sectionClass', 'Layout class (e.g. s1..s6)'),
    text('sectionId', 'Anchor ID'),
    checkField('imageFirst', 'Show image on left'),
    imageField('image', 'Section image'),
    text('imageAlt', 'Image alt text'),
    body('description', 'Lead description'),
    body('featuresLeft', 'Left column features (icon|Label per line)'),
    body('featuresRight', 'Right column features (icon|Label per line)'),
    text('metaTitle', 'Meta title'),
    body('metaDescription', 'Meta description'),
    orderField,
    publication,
  ],
}
adminModules['pricing-plans'] = {
  title: 'Pricing Plans',
  name: 'pricing plan',
  orderable: true,
  fields: [
    text('name', 'Plan name (e.g. Plan — 01)', { required: true }),
    text('price', 'Price (e.g. 5,00,000)', { required: true }),
    text('currency', 'Currency symbol (e.g. ₹)'),
    text('billingCycle', 'Billing cycle (e.g. / one-time)'),
    text('subtitle', 'Subtitle'),
    text('badge', 'Badge label (e.g. Recommended)'),
    checkField('featured', 'Featured / Recommended card'),
    body('featuresOrder', 'Features list (Label|included or Label|excluded per line)'),
    text('techStack', 'Technology stack (comma separated)'),
    text('ctaText', 'Button label'),
    text('ctaUrl', 'Button URL'),
    orderField,
    publication,
  ],
}
adminModules.sections = {
  title: 'Page Sections',
  name: 'section',
  orderable: true,
  fields: [
    text('name', 'Section name', { required: true }),
    text('sectionKey', 'Section key (e.g. hero-home, founder-section)', { required: true }),
    text('pageSlug', 'Page URL'),
    text('kicker', 'Kicker / badge'),
    body('title', 'Heading (HTML allowed)'),
    body('subtitle', 'Subtitle / bio paragraphs'),
    imageField('image', 'Section image'),
    text('imageAlt', 'Image alt text'),
    text('extraTitle', 'Secondary heading'),
    body('extraSubtitle', 'Secondary subtitle'),
    body('description', 'Additional content'),
    body('items', 'Primary items list (one per line)'),
    body('extraList', 'Secondary items / social links (one per line)'),
    text('ctaText', 'Primary button label'),
    text('ctaUrl', 'Primary button URL'),
    text('secondaryCtaText', 'Secondary button label'),
    text('secondaryCtaUrl', 'Secondary button URL'),
    orderField,
    publication,
  ],
}
adminModules.clients = {
  title: 'Trusted Clients',
  name: 'client',
  orderable: true,
  fields: [
    text('name', 'Client name', { required: true }),
    imageField('image', 'Client logo'),
    imageField('portfolioImage', 'Portfolio logo (optional)'),
    text('alt', 'Logo alt text'),
    checkField('featuredOnHome', 'Show in Home slider'),
    orderField,
    publication,
  ],
}
adminModules.videos = {
  title: 'Video Gallery',
  name: 'video',
  orderable: true,
  fields: [
    text('title', 'Episode title', { required: true }),
    text('url', 'Instagram Reel URL', { required: true }),
    text('embedUrl', 'Embed URL'),
    text('ctaLabel', 'Link label (e.g. Open on Instagram)'),
    orderField,
    publication,
  ],
}
adminModules.settings = {
  title: 'Website Settings',
  name: 'setting',
  fields: [
    list('name', 'Setting', [
      'siteName',
      'siteUrl',
      'metaDescription',
      'phone',
      'whatsapp',
      'whatsappMessage',
      'email',
      'supportEmail',
      'address',
      'logo',
      'logoAlt',
      'headerCtaText',
      'headerCtaUrl',
      'copyrightText',
      'mobileCopyrightText',
      'founderName',
      'founderImage',
      'inquiryRequirements',
      'inquiryBudgets',
      'retailerCredits',
    ]),
    body('value', 'Value (or URL)'),
  ],
}
adminModules.notifications = { title: 'Website Notifications', name: 'notification', fields: [text('name', 'Title', { required: true }), body('message', 'Message'), text('url', 'Link URL'), publication] }
adminModules.media = { title: 'Media Library', name: 'media', endpoint: '/api/media', fields: [text('name', 'Name'), text('alt', 'Alternative text'), text('url', 'Public URL', { readOnly: true })] }
adminModules.seo = { title: 'SEO', name: 'SEO entry', endpoint: '/api/seo', existingOnly: true, fields: [text('name', 'Page', { readOnly: true }), text('slug', 'URL', { readOnly: true }), text('metaTitle', 'Meta title'), body('metaDescription', 'Meta description'), text('canonical', 'Canonical URL')] }
adminModules['retailer-enrollments'] = { title: 'Saved customer drafts', name: 'customer draft', collection: 'enrollments', existingOnly: true, fields: [text('name', 'Customer name', { required: true }), text('mobile', 'Mobile', { required: true }), text('email', 'Email', { type: 'email' }), body('address', 'Address'), text('price', 'Device price', { type: 'number' }), text('down', 'Down payment', { type: 'number' }), text('months', 'EMI months', { type: 'number' }), text('date', 'First EMI date', { type: 'date' })] }
adminModules['retailer-imei'] = { title: 'Saved IMEI drafts', name: 'IMEI draft', collection: 'imei-drafts', existingOnly: true, fields: [text('type', 'Key type', { readOnly: true }), text('firstImei', 'IMEI 1', { required: true, pattern: '[0-9]{15}' }), text('secondImei', 'IMEI 2', { required: true, pattern: '[0-9]{15}' })] }
adminModules['retailer-credit-requests'] = { title: 'Credit check requests', name: 'credit check request', collection: 'credit-requests', existingOnly: true, fields: [text('name', 'Customer name', { required: true }), text('mobile', 'Mobile', { required: true }), text('panSuffix', 'PAN last four characters', { readOnly: true }), text('status', 'Status', { readOnly: true })] }
adminModules['retailer-orders'] = { title: 'Credit purchase requests', name: 'purchase request', collection: 'orders', existingOnly: true, fields: [list('package', 'Package', ['Starter', 'Growth', 'Professional', 'Business']), text('amount', 'Amount', { type: 'number', readOnly: true }), text('status', 'Status', { readOnly: true })] }
for (const key of ['categories', 'tags']) adminModules[key] = { title: key === 'categories' ? 'Categories' : 'Tags', name: key.slice(0, -1), fields: [text('name', 'Name', { required: true }), text('slug', 'Slug', { required: true }), body('description', 'Description')] }

export const adminEditors = {
  'create-page': ['pages', 'Create Page'],
  'create-casestudy': ['casestudies', 'Create Case Study'],
  'add-admin': ['admin-list', 'Add New Admin'],
}
