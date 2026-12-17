import * as React from 'react'
import { Outlet } from 'react-router-dom'
import { useCollection } from '../../shared/useCollection.js'
import { Trash2, X } from '../../shared/icons.js'
const initialFaqs = []

export function FaqWorkspace() {
  const [faqs, setFaqs] = useCollection('faqs', initialFaqs)
  const [query, setQuery] = React.useState('')
  const [editing, setEditing] = React.useState(null)
  const [question, setQuestion] = React.useState('')
  const [answer, setAnswer] = React.useState('')
  const [faqStatus, setFaqStatus] = React.useState('Published')
  const [faqPlacement, setFaqPlacement] = React.useState('all')
  const [notice, setNotice] = React.useState('')
  const [deleteTarget, setDeleteTarget] = React.useState(null)
  const [savedSeo, persistSeo] = useCollection('faq-seo', {
    title: '',
    description: '',
    keywords: '',
    canonical: '',
    heading: '',
  })

  const [seo, setSeo] = React.useState({ title: '', description: '', keywords: '', canonical: '', heading: '' })
  React.useEffect(() => setSeo(savedSeo), [savedSeo])

  async function moveFaq(id, position) {
    const saved = await setFaqs((current) => {
      const reordered = [...current]
      const index = reordered.findIndex((faq) => faq.id === id)
      if (index < 0) return current
      const [faq] = reordered.splice(index, 1)
      reordered.splice(
        Math.max(0, Math.min(reordered.length, position)),
        0,
        faq,
      )
      return reordered
    })
    setNotice(saved ? 'FAQ order updated.' : 'FAQ order could not be saved.')
  }

  function resetForm() {
    setQuestion('')
    setAnswer('')
    setFaqStatus('Published')
    setFaqPlacement('all')
    setEditing(null)
    setNotice('')
  }

  return (
    <div className="cat-page faq-manager">
      <Outlet
        context={{
          faqs,
          setFaqs,
          query,
          setQuery,
          editing,
          setEditing,
          question,
          setQuestion,
          answer,
          setAnswer,
          faqStatus,
          setFaqStatus,
          faqPlacement,
          setFaqPlacement,
          setNotice,
          setDeleteTarget,
          seo,
          setSeo,
          saveSeo: () => persistSeo(seo),
          moveFaq,
          resetForm,
        }}
      />
      {notice && (
        <p className={'cat-notice'} role={'status'}>
          {notice}
        </p>
      )}
      <p className={'faq-design-note'}>
        {'Published changes appear automatically on the website.'}
      </p>
      {deleteTarget && (
        <div className={'faq-overlay'} onClick={() => setDeleteTarget(null)}>
          <section
            role={'dialog'}
            aria-modal={'true'}
            aria-labelledby={'faq-delete-title'}
            onClick={(Z) => Z.stopPropagation()}
          >
            <button
              className={'faq-close'}
              aria-label={'Close delete confirmation'}
              onClick={() => setDeleteTarget(null)}
            >
              <X size={19} />
            </button>
            <Trash2 color={'#c44f69'} size={28} />
            <h2 id={'faq-delete-title'}>{'Delete this FAQ?'}</h2>
            <p>{deleteTarget.q}</p>
            <small>{'This removes the question from the website.'}</small>
            <div className={'faq-form-footer'}>
              <button
                autoFocus={!0}
                className={'cat-cancel'}
                onClick={() => setDeleteTarget(null)}
              >
                {'Cancel'}
              </button>
              <button
                className={'faq-delete-confirm'}
                onClick={async () => {
                  const saved = await setFaqs(current => current.filter(item => item.id !== deleteTarget.id))
                  if (saved) { setDeleteTarget(null); setNotice('FAQ removed.') }
                  else setNotice('FAQ could not be removed.')
                }}
              >
                {'Delete FAQ'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
