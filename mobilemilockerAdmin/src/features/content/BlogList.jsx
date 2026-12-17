import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  MousePointer2,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
  X,
} from '../../shared/icons.js'
import {
  loadBlogs,
  useBlogRecords,
  toggleBlog,
  deleteBlog,
  reorderBlog,
} from './blogRecords.js'

function BlogList() {
  const [loadError, setLoadError] = React.useState('')
  React.useEffect(() => {
    loadBlogs().catch((error) => setLoadError(error.message))
    const failed = event => setLoadError(event.detail)
    window.addEventListener('blog-error', failed)
    return () => window.removeEventListener('blog-error', failed)
  }, [])
  const r = useBlogRecords(),
    [d, h] = React.useState(''),
    [s, k] = React.useState('all'),
    [f, x] = React.useState(null),
    [M, p] = React.useState(''),
    v = r.filter(
      (y) =>
        (y.title + ' ' + y.category).toLowerCase().includes(d.toLowerCase()) &&
        (s === 'all' || (s === 'enabled' ? y.enabled : !y.enabled)),
    ),
    m = r.filter((y) => y.enabled).length
  return (
    <div className={'cat-page blog-list-page'}>
      <header className={'cat-page-head'}>
        <div>
          <p>
            {'BLOG MANAGEMENT '}
            <span>{'WEBSITE CONTENT'}</span>
          </p>
          <h1>{'All Blogs'}</h1>
          <div>
            {'Manage your stories, visibility and website display order.'}
          </div>
        </div>
        <Link className={'cat-save'} to={'/admin/blogs/create'}>
          <Plus size={18} />
          {'Create Blog'}
        </Link>
      </header>
      <div className={'blog-list-stats'}>
        {[
          [BookOpen, 'Total Blogs', r.length],
          [Power, 'Enabled Blogs', m],
          [
            MousePointer2,
            'Total Clicks',
            r.reduce((y, L) => y + (L.clicks || 0), 0).toLocaleString('en-IN'),
          ],
        ].map(([y, L, w]) => (
          <article key={L}>
            <span>{React.createElement(y, { size: 23 })}</span>
            <div>
              <small>{L}</small>
              <strong>{w}</strong>
            </div>
          </article>
        ))}
      </div>
      <section className={'cat-card blog-list-card'}>
        <div className={'blog-list-toolbar'}>
          <label>
            <Search size={18} />
            <input
              aria-label={'Search blogs'}
              value={d}
              onChange={(y) => h(y.target.value)}
              placeholder={'Search title or category…'}
            />
          </label>
          <select
            aria-label={'Filter blogs by status'}
            value={s}
            onChange={(y) => k(y.target.value)}
          >
            <option value={'all'}>{'All Statuses'}</option>
            <option value={'enabled'}>{'Enabled'}</option>
            <option value={'disabled'}>{'Disabled'}</option>
          </select>
        </div>
        <div className={'blog-list-table-wrap'}>
          <table>
            <thead>
              <tr>
                <th>{'Display Order'}</th>
                <th>{'Blog'}</th>
                <th>{'Category'}</th>
                <th>{'Date'}</th>
                <th>{'Clicks'}</th>
                <th>{'Status'}</th>
                <th>{'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {v.map((y) => {
                const L = r.findIndex((w) => w.id === y.id)
                return (
                  <tr key={y.id}>
                    <td>
                      <div className={'blog-order'}>
                        <select
                          aria-label={'Display order for ' + y.title}
                          value={L}
                          onChange={async (w) => { if (await reorderBlog(y.id, Number(w.target.value))) p('Display order updated.') }}
                        >
                          {r.map((w, z) => (
                            <option value={z} key={z}>
                              {z + 1}
                            </option>
                          ))}
                        </select>
                        <div>
                          <button
                            aria-label={'Move up ' + y.title}
                            disabled={!L}
                            onClick={() => reorderBlog(y.id, L - 1)}
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            aria-label={'Move down ' + y.title}
                            disabled={L === r.length - 1}
                            onClick={() => reorderBlog(y.id, L + 1)}
                          >
                            <ArrowDown size={13} />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className={'blog-list-title'}>
                        <span>
                          <BookOpen size={21} />
                        </span>
                        <div>
                          <Link to={'/admin/blogs/edit/' + y.id}>
                            {y.title}
                          </Link>
                          <small>
                            {'/blog/'}
                            {y.slug}
                          </small>
                          <em>
                            {y.status === 'draft' ? 'Draft' : 'Published'}
                          </em>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={'blog-list-category'}>
                        {y.category || 'Uncategorized'}
                      </span>
                    </td>
                    <td className={'blog-list-date'}>{y.date}</td>
                    <td>
                      <span className={'blog-clicks'}>
                        <MousePointer2 size={14} />
                        {(y.clicks || 0).toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td>
                      <button
                        type={'button'}
                        className={'blog-enable ' + (y.enabled ? 'on' : '')}
                        aria-pressed={y.enabled}
                        aria-label={
                          (y.enabled ? 'Disable ' : 'Enable ') + y.title
                        }
                        onClick={async () => { if (await toggleBlog(y.id)) p('Visibility updated.') }}
                      >
                        <span />
                        {y.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td>
                      <div className={'blog-list-actions'}>
                        <Link
                          aria-label={'Edit ' + y.title}
                          to={'/admin/blogs/edit/' + y.id}
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          aria-label={'Delete ' + y.title}
                          onClick={() => x(y)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!v.length && (
            <p className={'blog-list-empty'}>{'No blogs match your search.'}</p>
          )}
        </div>
        <footer>
          <span>
            {v.length}
            {' blogs shown'}
          </span>
          <span>{'Position 1 appears first on the website.'}</span>
        </footer>
      </section>
      {M && (
        <p className={'cat-notice'} role={'status'}>
          {M}
        </p>
      )}
      <div className={'blog-list-disclaimer'}>
        {'Published changes appear automatically on the website.'}
      </div>
      {f && (
        <div className={'blog-list-overlay'} onClick={() => x(null)}>
          <section
            role={'dialog'}
            aria-modal={'true'}
            aria-labelledby={'delete-blog-title'}
            onClick={(y) => y.stopPropagation()}
          >
            <button
              className={'blog-list-close'}
              aria-label={'Close delete confirmation'}
              onClick={() => x(null)}
            >
              <X size={19} />
            </button>
            <span className={'blog-delete-icon'}>
              <Trash2 size={24} />
            </span>
            <h2 id={'delete-blog-title'}>{'Delete this blog?'}</h2>
            <p>{f.title}</p>
            <small>{'This removes the blog from the workspace.'}</small>
            <div>
              <button
                autoFocus={!0}
                className={'cat-cancel'}
                onClick={() => x(null)}
              >
                {'Cancel'}
              </button>
              <button
                className={'blog-confirm-delete'}
                onClick={async () => { if (await deleteBlog(f.id)) { x(null); p('Blog removed.') } }}
              >
                {'Delete Blog'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export { BlogList }
