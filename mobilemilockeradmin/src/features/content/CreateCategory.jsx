import { sendJson } from '../../shared/api.js'
import { encodeFile } from '../../shared/storage.js'
import { useCollection } from '../../shared/useCollection.js'
import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Check,
  FolderTree,
  ImagePlus,
  Plus,
  Search,
  X,
} from '../../shared/icons.js'
import { initialCategories } from './CategoryList.jsx'

const slugifyCategory = (r) =>
  r
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')

function CategoryImageInput({ prefix: r }) {
  const [uploadedUrl, setUploadedUrl] = React.useState('')
  const [d, h] = React.useState(null),
    [s, k] = React.useState(''),
    [f, x] = React.useState('')
  return (
    React.useEffect(() => {
      if (!d) {
        k('')
        return
      }
      const M = URL.createObjectURL(d)
      return (k(M), () => URL.revokeObjectURL(M))
    }, [d]),
    (
      <div className={'cat-image-field'}><input type="hidden" name={r + '-image-url'} value={uploadedUrl} />
        <span className={'cat-label'}>
          {r}
          {' Image'}
        </span>
        <label className={'cat-upload ' + (s ? 'has-image' : '')}>
          {s ? (
            <img src={s} alt={r + ' image preview'} />
          ) : (
            <>
              <span className={'cat-upload-icon'}>
                <ImagePlus size={23} />
              </span>
              <strong>{'Click to upload an image'}</strong>
              <span>{'JPG, PNG or WebP · Up to 5 MB'}</span>
            </>
          )}
          <input
            aria-label={r + ' image'}
            type={'file'}
            accept={'image/jpeg,image/png,image/webp'}
            onChange={async (M) => {
              const p = M.target.files?.[0]
              if (
                (x(''),
                p &&
                  (!['image/jpeg', 'image/png', 'image/webp'].includes(
                    p.type,
                  ) ||
                    p.size > 5 * 1024 * 1024))
              ) {
                ;(x('Choose a JPG, PNG or WebP image under 5 MB.'),
                  (M.target.value = ''))
                return
              }
              if (!p) return
              try {
                const { record } = await sendJson('/api/media', { name: p.name, data: await encodeFile(p) })
                h(p); setUploadedUrl(record.url)
              } catch (error) { x(error.message) }
            }}
          />
        </label>
        {d && (
          <div className={'cat-file-name'}>
            <span>{d.name}</span>
            <button
              type={'button'}
              onClick={() => { h(null); setUploadedUrl('') }}
              aria-label={'Remove ' + r.toLowerCase() + ' image'}
            >
              <X size={15} />
            </button>
          </div>
        )}
        {f && (
          <small role={'alert'} className={'cat-error'}>
            {f}
          </small>
        )}
        <label className={'cat-field'}>
          <span>
            {'Image Alt Text '}
            <small>{'Optional'}</small>
          </span>
          <input placeholder={'Describe the image'} name={r + '-image-alt'} />
        </label>
      </div>
    )
  )
}

function CategorySeoFields({ prefix: r, name: d, slug: h }) {
  const [s, k] = React.useState(''),
    [f, x] = React.useState('')
  return (
    <div className={'cat-seo'}>
      <div className={'cat-section-label'}>
        <Search size={17} />
        <h3>{'SEO Details'}</h3>
        <span>{'Optional'}</span>
      </div>
      <div className={'cat-form-grid'}>
        <label className={'cat-field'}>
          <span>
            {'Meta Title '}
            <small>
              {s.length}
              {'/60'}
            </small>
          </span>
          <input
            value={s}
            onChange={(M) => k(M.target.value)}
            placeholder={d || 'Enter SEO title'}
            maxLength={60}
            name={r + '-meta-title'}
          />
        </label>
        <label className={'cat-field'}>
          <span>{'Meta Keywords'}</span>
          <input
            placeholder={'EMI locker, mobile security…'}
            name={r + '-meta-keywords'}
          />
        </label>
        <label className={'cat-field cat-span'}>
          <span>
            {'Meta Description '}
            <small>
              {f.length}
              {'/160'}
            </small>
          </span>
          <textarea
            rows={3}
            value={f}
            onChange={(M) => x(M.target.value)}
            placeholder={'Write a short description for search results.'}
            maxLength={160}
            name={r + '-meta-description'}
          />
        </label>
        <label className={'cat-field cat-span'}>
          <span>{'Canonical URL'}</span>
          <input
            type={'url'}
            placeholder={
              'https://mobileemilocker.com/blog/' + (h || 'category-url')
            }
            name={r + '-canonical'}
          />
        </label>
      </div>
      <div className={'cat-search-preview'}>
        <span>{'SEARCH RESULT PREVIEW'}</span>
        <small>
          {'mobileemilocker.com › blog › '}
          {h || 'category-url'}
        </small>
        <strong>{s || d || 'Your category title'}</strong>
        <p>
          {f ||
            'Your SEO description will appear here. Add a clear summary of what readers will find in this category.'}
        </p>
      </div>
    </div>
  )
}

function CreateCategory() {
  const [categories, saveCategories] = useCollection(
    'categories',
    initialCategories,
  )
  const [r, d] = React.useState(''),
    [h, s] = React.useState(''),
    [k, f] = React.useState(!1),
    [x, M] = React.useState(!1),
    [p, v] = React.useState(''),
    [m, y] = React.useState(''),
    [L, w] = React.useState(!1),
    [z, j] = React.useState('')
  return (
    <div className={'cat-page'}>
      <Link className={'blog-back-link'} to={'/admin/blog-categories'}>
        {'← Back to Categories'}
      </Link>
      <header className={'cat-page-head'}>
        <div>
          <p>
            {'BLOG MANAGEMENT '}
            <span>{'WEBSITE CONTENT'}</span>
          </p>
          <h1>{'Create Category'}</h1>
          <div>
            {'Organize your stories. Make every topic easy to discover.'}
          </div>
        </div>
        <span className={'cat-heading-icon'}>
          <FolderTree size={30} />
        </span>
      </header>
      <form
        onSubmit={async (event) => {
          event.preventDefault()
          if (categories.some(({ slug }) => slug === h.trim())) {
            j('This category URL is already in use.')
            return
          }
          const saved = await saveCategories((previous) => [
            ...previous,
            {
              id: crypto.randomUUID(),
              name: r.trim(),
              slug: h.trim(),
              sub: x ? p.trim() : '',
              subSlug: x ? m.trim() : '',
              form: Object.fromEntries(new FormData(event.currentTarget)),
              color: 'blue',
            },
          ])
          j(saved ? 'Category saved.' : 'Category could not be saved. Reload and try again.')
        }}
        onReset={() => {
          ;(d(''), s(''), f(!1), M(!1), v(''), y(''), w(!1), j(''))
        }}
      >
        <section className={'cat-card'}>
          <div className={'cat-card-heading'}>
            <span className={'cat-number'}>{'01'}</span>
            <div>
              <h2>{'Category Details'}</h2>
              <p>{'Create a clear home for your blog posts.'}</p>
            </div>
            <span className={'cat-required-badge'}>{'Main category'}</span>
          </div>
          <div className={'cat-basic'}>
            <div>
              <div className={'cat-form-grid'}>
                <label className={'cat-field cat-span'}>
                  <span>
                    {'Category Name '}
                    <b>{'*'}</b>
                  </span>
                  <input
                    required={!0}
                    value={r}
                    onChange={(S) => {
                      ;(d(S.target.value),
                        k || s(slugifyCategory(S.target.value)))
                    }}
                    placeholder={'e.g. Mobile Security'}
                    name={'category-name'}
                  />
                </label>
                <label className={'cat-field cat-span'}>
                  <span>
                    {'Category URL '}
                    <b>{'*'}</b>
                  </span>
                  <div className={'cat-url-input'}>
                    <span>{'/blog/'}</span>
                    <input
                      required={!0}
                      pattern={'[a-z0-9]+(-[a-z0-9]+)*'}
                      title={'Use lowercase letters, numbers and hyphens.'}
                      value={h}
                      onChange={(S) => {
                        ;(f(!0), s(slugifyCategory(S.target.value)))
                      }}
                      placeholder={'mobile-security'}
                      name={'category-url'}
                    />
                  </div>
                  <small className={'cat-hint'}>
                    {'Auto-generated from the name. You can edit it.'}
                  </small>
                </label>
                <label className={'cat-field cat-span'}>
                  <span>
                    {'Description '}
                    <small>{'Optional'}</small>
                  </span>
                  <textarea
                    rows={3}
                    placeholder={'What is this category about?'}
                    name={'category-description'}
                  />
                </label>
              </div>
            </div>
            <CategoryImageInput prefix={'Category'} />
          </div>
          <CategorySeoFields prefix={'category'} name={r} slug={h} />
        </section>
        <section className={'cat-card cat-sub ' + (x ? 'is-open' : '')}>
          <div className={'cat-sub-heading'}>
            <div className={'cat-card-heading'}>
              <span className={'cat-number'}>{'02'}</span>
              <div>
                <h2>
                  {'Subcategory '}
                  <span className={'cat-optional'}>{'Optional'}</span>
                </h2>
                <p>{'Add a more specific topic under this category.'}</p>
              </div>
            </div>
            <button
              type={'button'}
              className={'cat-sub-toggle'}
              aria-expanded={x}
              aria-controls={'subcategory-fields'}
              onClick={() => M(!x)}
            >
              {x ? 'Remove Subcategory' : 'Add Subcategory'}
              {x ? <X size={16} /> : <Plus size={17} />}
            </button>
          </div>
          {x && (
            <div id={'subcategory-fields'} className={'cat-sub-content'}>
              <div className={'cat-parent'}>
                <FolderTree size={16} />
                <span>{'Parent category'}</span>
                <strong>{r || 'Your main category'}</strong>
              </div>
              <div className={'cat-basic'}>
                <div className={'cat-form-grid'}>
                  <label className={'cat-field cat-span'}>
                    <span>{'Subcategory Name'}</span>
                    <input
                      value={p}
                      onChange={(S) => {
                        ;(v(S.target.value),
                          L || y(slugifyCategory(S.target.value)))
                      }}
                      placeholder={'e.g. Android Security'}
                      name={'subcategory-name'}
                    />
                  </label>
                  <label className={'cat-field cat-span'}>
                    <span>{'Subcategory URL'}</span>
                    <div className={'cat-url-input'}>
                      <span>{'/blog/'}</span>
                      <input
                        pattern={'[a-z0-9]+(-[a-z0-9]+)*'}
                        value={m}
                        onChange={(S) => {
                          ;(w(!0), y(slugifyCategory(S.target.value)))
                        }}
                        placeholder={'android-security'}
                        name={'subcategory-url'}
                      />
                    </div>
                  </label>
                  <label className={'cat-field cat-span'}>
                    <span>
                      {'Description '}
                      <small>{'Optional'}</small>
                    </span>
                    <textarea
                      rows={3}
                      placeholder={'A short description of this subcategory'}
                      name={'subcategory-description'}
                    />
                  </label>
                </div>
                <CategoryImageInput prefix={'Subcategory'} />
              </div>
              <CategorySeoFields prefix={'subcategory'} name={p} slug={m} />
            </div>
          )}
        </section>
        {z && (
          <div className={'cat-notice'} role={'status'}>
            <Check size={18} />
            {z}
          </div>
        )}
        <div className={'cat-actions'}>
          <span>
            {'Preview design · Database connection will be added later.'}
          </span>
          <div>
            <button type={'reset'} className={'cat-cancel'}>
              {'Reset'}
            </button>
            <button type={'submit'} className={'cat-save'}>
              {'Create Category'}
              <ArrowUpRight size={18} />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export { CreateCategory }
