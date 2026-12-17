import { useOutletContext } from 'react-router-dom'
import { ArrowUpRight, Check, Hash, Plus, Search } from '../../shared/icons.js'
import { initialTagForm, slugifyTag } from './TagWorkspace.jsx'
import { TagHeading } from './TagHeading.jsx'
export function CreateTag() {
  const {
    form: form,
    setForm: setForm,
    setSlugEdited: setSlugEdited,
    tags: tags,
    setTags: setTags,
    editing: editing,
    setEditing: setEditing,
    notice: notice,
    setNotice: setNotice,
    updateField: updateField,
    reset: reset,
  } = useOutletContext()
  return (
    <>
      <TagHeading title={editing ? 'Edit Tag' : 'Create Tag'} editingForm />
      <div className="tag-layout ">
        <form
          className={'cat-card tag-editor'}
          onSubmit={async (V) => {
            if (
              (V.preventDefault(),
              tags.some((P) => P.slug === form.slug && P.id !== editing))
            ) {
              setNotice('This tag URL is already in use.')
              return
            }
            const B = {
              ...form,
              id: editing || Date.now(),
              color: 'blue',
            }
            const saved = await setTags(current => editing ? current.map(item => item.id === editing ? B : item) : [B, ...current])
            if (!saved) { setNotice('Tag could not be saved.'); return }
            setForm(initialTagForm); setSlugEdited(false); setEditing(null); setNotice('Tag saved.')
          }}
        >
          <div className={'cat-card-heading'}>
            <span className={'cat-number'}>
              <Plus size={20} />
            </span>
            <div>
              <h2>{editing ? 'Edit Tag' : 'Create Tag'}</h2>
              <p>{'A simple label. Better discovery.'}</p>
            </div>
          </div>
          <div className={'tag-fields'}>
            <label className={'cat-field'}>
              <span>
                {'Tag Name '}
                <b>{'*'}</b>
              </span>
              <input
                required={!0}
                name={'tag-name'}
                value={form.name}
                onChange={(V) => updateField('name', V.target.value)}
                placeholder={'e.g. Mobile Security'}
              />
            </label>
            <label className={'cat-field'}>
              <span>
                {'Tag URL '}
                <b>{'*'}</b>
              </span>
              <div className={'cat-url-input'}>
                <span>{'/blog/tag/'}</span>
                <input
                  required={!0}
                  name={'tag-url'}
                  pattern={'[a-z0-9]+(-[a-z0-9]+)*'}
                  value={form.slug}
                  onChange={(V) => {
                    ;(setSlugEdited(!0),
                      updateField('slug', slugifyTag(V.target.value)))
                  }}
                  placeholder={'mobile-security'}
                />
              </div>
              <small className={'cat-hint'}>
                {'Auto-generated. Edit it anytime.'}
              </small>
            </label>
            <label className={'cat-field'}>
              <span>
                {'Description '}
                <small>{'Optional'}</small>
              </span>
              <textarea
                rows={3}
                value={form.description}
                onChange={(V) => updateField('description', V.target.value)}
                placeholder={'A short description of this topic.'}
              />
            </label>
          </div>
          <div className={'cat-seo'}>
            <div className={'cat-section-label'}>
              <Search size={17} />
              <h3>{'SEO Details'}</h3>
              <span>{'Optional'}</span>
            </div>
            <div className={'tag-fields'}>
              <label className={'cat-field'}>
                <span>
                  {'Meta Title '}
                  <small>
                    {form.title.length}
                    {'/60'}
                  </small>
                </span>
                <input
                  maxLength={60}
                  value={form.title}
                  onChange={(V) => updateField('title', V.target.value)}
                  placeholder={'Enter SEO title'}
                />
              </label>
              <label className={'cat-field'}>
                <span>
                  {'Meta Description '}
                  <small>
                    {form.meta.length}
                    {'/160'}
                  </small>
                </span>
                <textarea
                  rows={3}
                  maxLength={160}
                  value={form.meta}
                  onChange={(V) => updateField('meta', V.target.value)}
                  placeholder={'A clear summary for search results.'}
                />
              </label>
              <label className={'cat-field'}>
                <span>{'Meta Keywords'}</span>
                <input
                  value={form.keywords}
                  onChange={(V) => updateField('keywords', V.target.value)}
                  placeholder={'mobile security, EMI locker…'}
                />
              </label>
            </div>
          </div>
          {notice && (
            <p role={'status'} className={'cat-notice'}>
              <Check size={17} />
              {notice}
            </p>
          )}
          <div className={'tag-form-actions'}>
            <button type={'button'} className={'cat-cancel'} onClick={reset}>
              {editing ? 'Cancel' : 'Reset'}
            </button>
            <button type={'submit'} className={'cat-save'}>
              {editing ? 'Update Tag' : 'Create Tag'}
              <ArrowUpRight size={17} />
            </button>
          </div>
        </form>
        <div className="tag-right">
          <section className={'cat-card tag-preview'}>
            <div className={'cat-section-label'}>
              <Search size={18} />
              <h3>{'Search Preview'}</h3>
            </div>
            <div className={'cat-search-preview'}>
              <span>{'SEARCH RESULT PREVIEW'}</span>
              <small>
                {'mobileemilocker.com › blog › tag › '}
                {form.slug || 'tag-url'}
              </small>
              <strong>{form.title || form.name || 'Your tag title'}</strong>
              <p>
                {form.meta ||
                  'Your tag description will appear here in search results.'}
              </p>
            </div>
            <div className={'tag-topic-preview'}>
              <span>{'TAG PREVIEW'}</span>
              <div className={'tag-chip blue'}>
                <Hash size={14} />
                {form.name || 'Your Tag'}
              </div>
            </div>
          </section>
          <div className="tag-preview-note">
            Published changes appear automatically on the website.
          </div>
        </div>
      </div>
    </>
  )
}
