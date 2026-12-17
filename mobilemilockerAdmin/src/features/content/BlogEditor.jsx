import * as React from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BookOpen,
  Eye,
  FileText,
  ImagePlus,
  Plus,
  Save,
  Search,
  Settings2,
  Tags,
  Trash2,
  X,
} from '../../shared/icons.js'
import { sendJson } from '../../shared/api.js'
import { encodeFile } from '../../shared/storage.js'
import { useCollection } from '../../shared/useCollection.js'
import { loadBlogs, findBlog, saveBlog } from './blogRecords.js'

const slugifyBlog = (r) =>
  r
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')

function BlogImageInput({ label: r, hint: d, value, onUpload, alt, onAlt }) {
  const [h, s] = React.useState(null),
    [k, f] = React.useState(''),
    [x, M] = React.useState('')
  return (
    React.useEffect(() => {
      if (!h) {
        f('')
        return
      }
      const p = URL.createObjectURL(h)
      return (f(p), () => URL.revokeObjectURL(p))
    }, [h]),
    (
      <div className={'blog-photo'}>
        <span className={'cat-label'}>{r}</span>
        <label className={'cat-upload'}>
          {k ? (
            <img src={k} alt={r + ' preview'} />
          ) : (
            <>
              <span className={'cat-upload-icon'}>
                <ImagePlus size={24} />
              </span>
              <strong>{'Choose an image'}</strong>
              <span>{d}</span>
            </>
          )}
          <input
            aria-label={r}
            type={'file'}
            accept={'image/jpeg,image/png,image/webp'}
            onChange={async (p) => {
              const v = p.target.files?.[0]
              if (
                (M(''),
                v &&
                  (!['image/jpeg', 'image/png', 'image/webp'].includes(
                    v.type,
                  ) ||
                    v.size > 5242880))
              ) {
                ;(M('Use JPG, PNG or WebP under 5 MB.'), (p.target.value = ''))
                return
              }
              if (!v) return
              try {
                const { record } = await sendJson('/api/media', { name: v.name, alt: alt || '', data: await encodeFile(v) })
                s(v); onUpload(record.url)
              } catch (error) { M(error.message) }
            }}
          />
        </label>
        {h && (
          <div className={'cat-file-name'}>
            <span>{h.name}</span>
            <button
              type={'button'}
              aria-label={'Remove ' + r}
              onClick={() => { s(null); onUpload('') }}
            >
              <X size={15} />
            </button>
          </div>
        )}
        {x && (
          <p className={'cat-error'} role={'alert'}>
            {x}
          </p>
        )}
        <label className={'cat-field'}>
          <span>
            {'Image Alt Text '}
            <small>{'Optional'}</small>
          </span>
          <input placeholder={'Describe this image'} value={alt || ''} onChange={event => onAlt(event.target.value)} />
          {value && <a href={value} target="_blank" rel="noreferrer">View saved image</a>}
        </label>
      </div>
    )
  )
}

function EditorSection({
  number: r,
  title: d,
  sub: h,
  icon: s,
  tone: k = '',
  children: f,
}) {
  return (
    <section className={'cat-card blog-section ' + k}>
      <div className={'cat-card-heading'}>
        <span className={'cat-number'}>
          {React.createElement(s, { size: 20 })}
        </span>
        <div>
          <h2>{d}</h2>
          <p>{h}</p>
        </div>
        <span className={'blog-section-no'}>{r}</span>
      </div>
      <div className={'blog-section-body'}>{f}</div>
    </section>
  )
}

function BlogEditor({ blogId }) {
  const [ready, setReady] = React.useState(false)
  const [error, setError] = React.useState('')
  React.useEffect(() => {
    loadBlogs()
      .then(() => setReady(true))
      .catch((failure) => setError(failure.message))
  }, [])
  if (!ready) return <p role="status">{error || 'Loading blog…'}</p>
  if (blogId && !findBlog(blogId))
    return (
      <p>
        Blog not found. <Link to="/admin/blogs">Back to Blogs</Link>
      </p>
    )
  return <BlogEditorForm key={blogId} blogId={blogId} />
}

function BlogEditorForm({ blogId: r }) {
  const [categories] = useCollection('categories', [])
  const [tags] = useCollection('tags', [])
  const [saveError, setSaveError] = React.useState('')
  const [saving, setSaving] = React.useState(false)
  const d = useNavigate(),
    h = findBlog(r),
    [s, k] = React.useState({
      title: '',
      slug: '',
      short: '',
      long: '',
      category: '',
      date: new Date().toLocaleDateString('en-CA'),
      author: '',
      status: 'published',
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      focusKeyword: '',
      canonical: '',
      ...h,
    }),
    [f, x] = React.useState(Boolean(h)),
    [M, p] = React.useState(h?.tags || []),
    [v, m] = React.useState(
      h?.faqs || [
        {
          id: 1,
          q: '',
          a: '',
        },
      ],
    ),
    [y, L] = React.useState(''),
    [w, z] = React.useState(!1),
    j = (E, V) =>
      k((B) => ({
        ...B,
        [E]: V,
        ...(E === 'title' && !f
          ? {
              slug: slugifyBlog(V),
            }
          : {}),
      })),
    S = async (E = s.status) => {
      if (saving) return
      setSaving(true); setSaveError('')
      try {
        await saveBlog({ ...s, id: h?.id, status: E, tags: M, faqs: v.filter(item => item.q.trim() && item.a.trim()), enabled: h?.enabled ?? true })
        d('/admin/blogs')
      } catch (error) { setSaveError(error.message) } finally { setSaving(false) }
    }

  return (
    React.useEffect(() => {
      if (!w) return
      const E = (V) => {
        V.key === 'Escape' && z(!1)
      }
      return (
        window.addEventListener('keydown', E),
        () => window.removeEventListener('keydown', E)
      )
    }, [w]),
    (
      <div className={'cat-page blog-editor'}>
        <Link className={'blog-back-link'} to={'/admin/blogs'}>
          {'← Back to Blogs'}
        </Link>
        <header className={'cat-page-head'}>
          <div>
            <p>
              {'BLOG MANAGEMENT '}
              <span>{'WEBSITE CONTENT'}</span>
            </p>
            <h1>{h ? 'Edit Blog' : 'Create Blog'}</h1>
            <div>{'Shape your story. Share what matters.'}</div>
          </div>
          <span className={'cat-heading-icon'}>
            <BookOpen size={30} />
          </span>
        </header>
        {saveError && <p role="alert" className="notice">{saveError}</p>}
        <form aria-busy={saving}
          onSubmit={(E) => {
            ;(E.preventDefault(), S())
          }}
        >
          <div className={'blog-layout'}>
            <div className={'blog-main'}>
              <EditorSection
                number={'01'}
                title={'Blog Content'}
                sub={'Give your story a title and a clear voice.'}
                icon={FileText}
              >
                <div className={'blog-fields'}>
                  <label className={'cat-field'}>
                    <span>
                      {'Blog Title '}
                      <b>{'*'}</b>
                      <small>
                        {s.title.length}
                        {'/150'}
                      </small>
                    </span>
                    <input
                      required={!0}
                      maxLength={150}
                      value={s.title}
                      onChange={(E) => j('title', E.target.value)}
                      placeholder={'Enter a compelling blog title'}
                    />
                  </label>
                  <label className={'cat-field'}>
                    <span>
                      {'Blog URL '}
                      <b>{'*'}</b>
                    </span>
                    <div className={'cat-url-input'}>
                      <span>{'/blog/'}</span>
                      <input
                        required={!0}
                        pattern={'[a-z0-9]+(-[a-z0-9]+)*'}
                        value={s.slug}
                        onChange={(E) => {
                          ;(x(!0), j('slug', slugifyBlog(E.target.value)))
                        }}
                        placeholder={'your-blog-title'}
                      />
                    </div>
                  </label>
                  <label className={'cat-field'}>
                    <span>
                      {'Short Description '}
                      <b>{'*'}</b>
                      <small>
                        {s.short.length}
                        {'/300'}
                      </small>
                    </span>
                    <textarea
                      required={!0}
                      rows={3}
                      maxLength={300}
                      value={s.short}
                      onChange={(E) => j('short', E.target.value)}
                      placeholder={
                        'A brief introduction for blog cards and previews.'
                      }
                    />
                  </label>
                  <label className={'cat-field'}>
                    <span>
                      {'Long Description '}
                      <b>{'*'}</b>
                    </span>
                    <div className={'blog-write-label'}>
                      <span>
                        <FileText size={14} />
                        {' Article content'}
                      </span>
                      <span>
                        {s.long.trim() ? s.long.trim().split(/\s+/).length : 0}
                        {' words'}
                      </span>
                    </div>
                    <textarea
                      className={'blog-long'}
                      required={!0}
                      rows={12}
                      value={s.long}
                      onChange={(E) => j('long', E.target.value)}
                      placeholder={'Start writing your blog here…'}
                    />
                  </label>
                </div>
              </EditorSection>
              <EditorSection
                number={'02'}
                title={'Blog Images'}
                sub={'Make a strong first impression.'}
                icon={ImagePlus}
                tone={'blog-purple'}
              >
                <div className={'blog-photo-grid'}>
                  <BlogImageInput
                    label={'Small Image'} value={s.image} alt={s.imageAlt} onUpload={url => j('image', url)} onAlt={value => j('imageAlt', value)}
                    hint={'Blog card · Suggested 600 × 400'}
                  />
                  <BlogImageInput
                    label={'Blog Details Page Image'} value={s.coverImage} alt={s.coverAlt} onUpload={url => j('coverImage', url)} onAlt={value => j('coverAlt', value)}
                    hint={'Cover image · Suggested 1200 × 630'}
                  />
                </div>
                <p className={'blog-help'}>
                  {'JPG, PNG or WebP · Up to 5 MB per image'}
                </p>
              </EditorSection>
              <EditorSection
                number={'03'}
                title={'FAQs'}
                sub={'Answer the questions your readers may have.'}
                icon={BookOpen}
                tone={'blog-amber'}
              >
                <div className={'blog-faqs'}>
                  {v.map((E, V) => (
                    <div className={'blog-faq'} key={E.id}>
                      <div className={'blog-faq-heading'}>
                        <strong>
                          {'Question '}
                          {String(V + 1).padStart(2, '0')}
                        </strong>
                        <button
                          type={'button'}
                          aria-label={'Remove FAQ ' + (V + 1)}
                          onClick={() =>
                            m((B) => B.filter((P) => P.id !== E.id))
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <label className={'cat-field'}>
                        <span>{'Question'}</span>
                        <input
                          value={E.q}
                          onChange={(B) =>
                            m((P) =>
                              P.map((J) =>
                                J.id === E.id
                                  ? {
                                      ...J,
                                      q: B.target.value,
                                    }
                                  : J,
                              ),
                            )
                          }
                          placeholder={'What would your readers like to know?'}
                        />
                      </label>
                      <label className={'cat-field'}>
                        <span>{'Answer'}</span>
                        <textarea
                          rows={3}
                          value={E.a}
                          onChange={(B) =>
                            m((P) =>
                              P.map((J) =>
                                J.id === E.id
                                  ? {
                                      ...J,
                                      a: B.target.value,
                                    }
                                  : J,
                              ),
                            )
                          }
                          placeholder={'Write a clear, helpful answer.'}
                        />
                      </label>
                    </div>
                  ))}
                </div>
                <button
                  className={'cat-sub-toggle'}
                  type={'button'}
                  onClick={() =>
                    m((E) => [
                      ...E,
                      {
                        id: Date.now(),
                        q: '',
                        a: '',
                      },
                    ])
                  }
                >
                  <Plus size={16} />
                  {'Add FAQ'}
                </button>
              </EditorSection>
              <EditorSection
                number={'04'}
                title={'SEO Details'}
                sub={'Help the right readers find your blog.'}
                icon={Search}
                tone={'blog-teal'}
              >
                <div className={'cat-form-grid'}>
                  <label className={'cat-field cat-span'}>
                    <span>
                      {'Meta Title '}
                      <small>
                        {s.metaTitle.length}
                        {'/60'}
                      </small>
                    </span>
                    <input
                      maxLength={60}
                      value={s.metaTitle}
                      onChange={(E) => j('metaTitle', E.target.value)}
                      placeholder={s.title || 'Enter SEO title'}
                    />
                  </label>
                  <label className={'cat-field cat-span'}>
                    <span>
                      {'Meta Description '}
                      <small>
                        {s.metaDescription.length}
                        {'/160'}
                      </small>
                    </span>
                    <textarea
                      rows={3}
                      maxLength={160}
                      value={s.metaDescription}
                      onChange={(E) => j('metaDescription', E.target.value)}
                      placeholder={'Summarize this blog for search results.'}
                    />
                  </label>
                  <label className={'cat-field'}>
                    <span>{'Meta Keywords'}</span>
                    <input
                      value={s.metaKeywords || ''}
                      onChange={(E) => j('metaKeywords', E.target.value)}
                      placeholder={'EMI, mobile security…'}
                    />
                  </label>
                  <label className={'cat-field'}>
                    <span>{'Focus Keyword'}</span>
                    <input
                      value={s.focusKeyword || ''}
                      onChange={(E) => j('focusKeyword', E.target.value)}
                      placeholder={'Primary search keyword'}
                    />
                  </label>
                  <label className={'cat-field cat-span'}>
                    <span>{'Canonical URL'}</span>
                    <input
                      type={'url'}
                      value={s.canonical || ''}
                      onChange={(E) => j('canonical', E.target.value)}
                      placeholder={
                        'https://mobileemilocker.com/blog/' +
                        (s.slug || 'your-blog-title')
                      }
                    />
                  </label>
                </div>
                <div className={'cat-search-preview'}>
                  <span>{'SEARCH RESULT PREVIEW'}</span>
                  <small>
                    {'mobileemilocker.com › blog › '}
                    {s.slug || 'your-blog-title'}
                  </small>
                  <strong>
                    {s.metaTitle || s.title || 'Your blog title appears here'}
                  </strong>
                  <p>
                    {s.metaDescription ||
                      s.short ||
                      'Your description will appear here in search results.'}
                  </p>
                </div>
              </EditorSection>
            </div>
            <aside className={'blog-side'}>
              <EditorSection
                number={'05'}
                title={'Organization'}
                sub={'Put your blog in the right place.'}
                icon={Tags}
              >
                <div className={'blog-fields'}>
                  <label className={'cat-field'}>
                    <span>
                      {'Category '}
                      <b>{'*'}</b>
                    </span>
                    <select
                      required={!0}
                      value={s.category}
                      onChange={(E) => j('category', E.target.value)}
                    >
                      <option value={''}>{'Select category'}</option>
                      {categories.map(category => <option key={category.id} value={category.name}>{category.name}</option>)}
                    </select>
                  </label>
                  <label className={'cat-field'}>
                    <span>
                      {'Subcategory '}
                      <small>{'Optional'}</small>
                    </span>
                    <select disabled={!s.category} value={s.subcategory || ''} onChange={event => j('subcategory', event.target.value)}>
                      <option value={''}>{'Select subcategory'}</option>
                      {categories.filter(item => item.name === s.category && item.sub).map(item => <option key={item.id}>{item.sub}</option>)}
                    </select>
                  </label>
                  <div className={'cat-field'}>
                    <span>
                      {'Tags '}
                      <small>{'Select multiple'}</small>
                    </span>
                    <div className={'blog-tags'}>
                      {tags.map(tag => tag.name).map((E) => (
                        <button
                          type={'button'}
                          aria-pressed={M.includes(E)}
                          className={M.includes(E) ? 'selected' : ''}
                          onClick={() =>
                            p((V) =>
                              V.includes(E)
                                ? V.filter((B) => B !== E)
                                : [...V, E],
                            )
                          }
                          key={E}
                        >
                          {'# '}
                          {E}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className={'blog-help'}>
                    {'Manage available categories and tags from the content menu.'}
                  </p>
                </div>
              </EditorSection>
              <EditorSection
                number={'06'}
                title={'Publish Settings'}
                sub={'Choose when and how it appears.'}
                icon={Settings2}
                tone={'blog-purple'}
              >
                <div className={'blog-fields'}>
                  <label className={'cat-field'}>
                    <span>
                      {'Date '}
                      <b>{'*'}</b>
                    </span>
                    <input
                      required={!0}
                      type={'text'}
                      placeholder="YYYY-MM-DD (required for scheduled articles)"
                      value={s.date}
                      onChange={(E) => j('date', E.target.value)}
                    />
                  </label>
                  <label className={'cat-field'}>
                    <span>{'Status'}</span>
                    <select
                      value={s.status}
                      onChange={(E) => j('status', E.target.value)}
                    >
                      <option value={'draft'}>{'Draft'}</option>
                      <option value={'published'}>{'Published'}</option>
                      <option value={'scheduled'}>{'Scheduled'}</option>
                    </select>
                  </label>
                  <label className={'cat-field'}>
                    <span>{'Author'}</span>
                    <input
                      value={s.author}
                      onChange={(E) => j('author', E.target.value)}
                      placeholder={'Author name'}
                    />
                  </label>
                  <label className={'cat-field'}>
                    <span>
                      {'Reading Time '}
                      <small>{'Minutes · Optional'}</small>
                    </span>
                    <input
                      type={'number'}
                      min={'1'}
                      max={'999'}
                      value={s.readingTime || ''}
                      onChange={event => j('readingTime', event.target.value)}
                      placeholder={'e.g. 5'}
                    />
                  </label>
                  <label className={'blog-check'}>
                    <input type={'checkbox'} checked={s.featured || false} onChange={event => j('featured', event.target.checked)} />
                    {'Featured blog'}
                  </label>
                  <label className={'blog-check'}>
                    <input type={'checkbox'} checked={s.indexable !== false} onChange={event => j('indexable', event.target.checked)} />
                    {'Allow search engine indexing'}
                  </label>
                </div>
              </EditorSection>
              <div className={'blog-note'}>
                <span>{'READY TO SHARE?'}</span>
                <h3>{'A good story starts here.'}</h3>
                <p>
                  {
                    'Add your content, images and SEO details, then review the preview.'
                  }
                </p>
                <button type={'button'} onClick={() => z(!0)}>
                  <Eye size={17} />
                  {'Preview Blog'}
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </aside>
          </div>
          {y && (
            <div className={'cat-notice'} role={'status'}>
              {y}
            </div>
          )}
          <div className={'cat-actions blog-bottom'}>
            <span>{'Published changes appear automatically on the website.'}</span>
            <div>
              <button
                type={'button'}
                className={'cat-cancel'}
                onClick={() => z(!0)}
              >
                <Eye size={16} />
                {'Preview'}
              </button>
              <button
                type={'button'}
                className={'cat-cancel'}
                onClick={() => S('draft')}
              >
                <Save size={16} />
                {'Save Draft'}
              </button>
              <button type={'submit'} className={'cat-save'}>
                {h ? 'Update Blog' : 'Save Blog'}
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
        </form>
        {w && (
          <div className={'blog-preview-overlay'} onClick={() => z(!1)}>
            <section
              role={'dialog'}
              aria-modal={'true'}
              aria-labelledby={'blog-preview-title'}
              className={'blog-preview-modal'}
              onClick={(E) => E.stopPropagation()}
            >
              <button
                autoFocus={!0}
                type={'button'}
                className={'blog-preview-close'}
                onClick={() => z(!1)}
                aria-label={'Close blog preview'}
              >
                <X size={21} />
              </button>
              <p className={'blog-help'}>{'BLOG CONTENT PREVIEW'}</p>
              <h2 id={'blog-preview-title'}>{s.title || 'Your blog title'}</h2>
              <small>
                {s.category || 'Category'}
                {' · '}
                {s.date} {s.author && '· ' + s.author}
              </small>
              <p>{s.short || 'Your introduction will appear here.'}</p>
              <div className={'blog-preview-text'}>
                {s.long || 'Your article content will appear here.'}
              </div>
              {v.some((E) => E.q) && <h3>{'FAQs'}</h3>}
              {v
                .filter((E) => E.q)
                .map((E) => (
                  <div key={E.id}>
                    <h4>{E.q}</h4>
                    <p>{E.a}</p>
                  </div>
                ))}
            </section>
          </div>
        )}
      </div>
    )
  )
}

export { BlogEditor }
