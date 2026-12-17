import mongoose from 'mongoose'

export const COLLECTION_NAME_MAP = {
  pages: 'pages',
  blogs: 'blogs',
  categories: 'blog_categories',
  tags: 'blog_tags',
  faqs: 'faqs',
  'faq-seo': 'faq_seo',
  casestudies: 'casestudies',
  'header-menu': 'header_menu',
  'footer-menu': 'footer_menu',
  products: 'products',
  services: 'services',
  'pricing-plans': 'pricing_plans',
  sections: 'sections',
  clients: 'clients',
  videos: 'videos',
  settings: 'settings',
  notifications: 'notifications',
  layouts: 'layouts',
  media: 'media',
  inquiries: 'inquiries',
  roles: 'roles',
  'super-distributors': 'super_distributors',
  'national-stockists': 'national_stockists',
  distributors: 'distributors',
  retailers: 'retailers',
  'key-transactions': 'key_transactions',
  'distributor-key-transactions': 'distributor_key_transactions',
  support: 'support',
  enrollments: 'enrollments',
  'imei-drafts': 'imei_drafts',
  'customer-settings': 'customer_settings',
  kyc: 'retailer_kyc',
  'credit-requests': 'credit_requests',
  orders: 'orders',
  payments: 'payments',
}

const recordSchema = new mongoose.Schema(
  {
    ownerId: { type: String, default: '', index: true },
    recordId: { type: String, required: true },
    slug: { type: String, trim: true, index: true },
    status: { type: String, trim: true },
    displayOrder: { type: Number, default: 1000000 },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
)

recordSchema.index({ ownerId: 1, recordId: 1 }, { unique: true })
recordSchema.index({ ownerId: 1, displayOrder: 1 })

function resolveMongoCollectionName(collectionKey) {
  return COLLECTION_NAME_MAP[collectionKey] || String(collectionKey).replace(/[^a-z0-9_]+/gi, '_')
}

export function getRecordModel(connection, prefix, collectionKey) {
  const collection = resolveMongoCollectionName(collectionKey)
  const modelName = `${prefix}_${collection}`
  return connection.models[modelName] || connection.model(modelName, recordSchema, collection)
}
