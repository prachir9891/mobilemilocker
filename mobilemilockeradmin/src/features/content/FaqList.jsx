import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  MessageCircleQuestion,
  Pencil,
  Plus,
  Search,
  Trash2,
} from '../../shared/icons.js'
import { FaqHeading } from './FaqHeading.jsx'
export function FaqList() {
  const navigate = useNavigate()
  const {
    faqs: faqs,
    query: query,
    setQuery: setQuery,
    setEditing: setEditing,
    setQuestion: setQuestion,
    setAnswer: setAnswer,
    setFaqStatus: setFaqStatus,
    setFaqPlacement: setFaqPlacement,
    setNotice: setNotice,
    setDeleteTarget: setDeleteTarget,
    moveFaq: moveFaq,
    resetForm: resetForm,
  } = useOutletContext()
  return (
    <>
      <FaqHeading
        title="FAQs"
        description="Manage answers and choose the order visitors see them."
      >
        <div className="faq-head-actions">
          <Link className="faq-seo-link" to="/admin/faqs/seo">
            <Search size={16} />
            SEO Details
          </Link>
          <Link
            className="cat-save"
            to="/admin/faqs/create"
            onClick={resetForm}
          >
            <Plus size={17} />
            Create FAQ
          </Link>
        </div>
      </FaqHeading>
      <section className={'cat-card faq-list'}>
        <div className={'faq-list-toolbar'}>
          <div>
            <span className={'cat-number'}>
              <MessageCircleQuestion size={21} />
            </span>
            <div>
              <h2>
                {'All FAQs '}
                <small>{faqs.length}</small>
              </h2>
              <p>{'Question, answer and display order.'}</p>
            </div>
          </div>
          <label>
            <Search size={17} />
            <input
              aria-label={'Search FAQs'}
              value={query}
              onChange={(Z) => setQuery(Z.target.value)}
              placeholder={'Search questions or answers…'}
            />
          </label>
        </div>
        <div className={'faq-table-wrap'}>
          <table>
            <thead>
              <tr>
                <th>{'Display Order'}</th>
                <th>{'Question & Answer'}</th>
                <th>{'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {faqs
                .filter((Z) =>
                  (Z.q + ' ' + Z.a).toLowerCase().includes(query.toLowerCase()),
                )
                .map((Z) => {
                  const X = faqs.findIndex(($) => $.id === Z.id)
                  return (
                    <tr key={Z.id}>
                      <td>
                        <div className={'faq-order'}>
                          <select
                            aria-label={'Display order for ' + Z.q}
                            value={X}
                            onChange={($) => moveFaq(Z.id, +$.target.value)}
                          >
                            {faqs.map(($, te) => (
                              <option value={te} key={te}>
                                {te + 1}
                              </option>
                            ))}
                          </select>
                          <div>
                            <button
                              disabled={!X}
                              aria-label={'Move up ' + Z.q}
                              onClick={() => moveFaq(Z.id, X - 1)}
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              disabled={X === faqs.length - 1}
                              aria-label={'Move down ' + Z.q}
                              onClick={() => moveFaq(Z.id, X + 1)}
                            >
                              <ArrowDown size={13} />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>{Z.q}</strong>
                        <p>{Z.a}</p>
                        <small style={{ color: '#5c7288', display: 'inline-block', marginTop: '4px' }}>
                          {(Z.status || 'Published') + ' · ' + (Z.placement || 'all')}
                        </small>
                      </td>
                      <td>
                        <div className={'faq-actions'}>
                          <button
                            aria-label={'Edit ' + Z.q}
                            onClick={() => {
                              ;(setEditing(Z.id),
                                setQuestion(Z.q),
                                setAnswer(Z.a),
                                setFaqStatus(Z.status || 'Published'),
                                setFaqPlacement(Z.placement || 'all'),
                                setNotice(''),
                                navigate('/admin/faqs/create'))
                            }}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className={'danger'}
                            aria-label={'Delete ' + Z.q}
                            onClick={() => setDeleteTarget(Z)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
          {!faqs.some((Z) =>
            (Z.q + ' ' + Z.a).toLowerCase().includes(query.toLowerCase()),
          ) && <p className={'faq-empty'}>{'No matching FAQs.'}</p>}
        </div>
        <footer>
          <span>
            {faqs.length}
            {' FAQs · Website data'}
          </span>
          <span>{'Position 1 appears first on the website.'}</span>
        </footer>
      </section>
    </>
  )
}
