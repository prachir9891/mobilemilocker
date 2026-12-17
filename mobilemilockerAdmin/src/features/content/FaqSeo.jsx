import { Link, useOutletContext } from 'react-router-dom'
import { Save, Search } from '../../shared/icons.js'
import { FaqHeading } from './FaqHeading.jsx'
export function FaqSeo() {
  const { seo: seo, setSeo: setSeo, setNotice: setNotice, saveSeo } = useOutletContext()
  return (
    <>
      <FaqHeading
        title="FAQs Page SEO"
        description="Make your FAQs page easier to discover."
      />
      <form
        className={'cat-card faq-seo'}
        onSubmit={async event => {
          event.preventDefault()
          const saved = await saveSeo()
          setNotice(saved ? 'SEO details saved.' : 'SEO details could not be saved.')
        }}
      >
        <div className={'cat-card-heading'}>
          <span className={'cat-number'}>
            <Search size={21} />
          </span>
          <div>
            <h2>{'FAQs Page SEO Details'}</h2>
            <p>{'SEO settings for the complete FAQs page.'}</p>
          </div>
        </div>
        <div className={'faq-form-fields cat-form-grid'}>
          <label className={'cat-field cat-span'}>
            <span>{'Page Heading'}</span>
            <input
              value={seo.heading}
              onChange={(Z) =>
                setSeo((X) => ({
                  ...X,
                  heading: Z.target.value,
                }))
              }
              placeholder={'Frequently Asked Questions'}
            />
          </label>
          <label className={'cat-field cat-span'}>
            <span>
              {'Meta Title '}
              <small>
                {seo.title.length}
                {'/60'}
              </small>
            </span>
            <input
              maxLength={60}
              value={seo.title}
              onChange={(Z) =>
                setSeo((X) => ({
                  ...X,
                  title: Z.target.value,
                }))
              }
              placeholder={'Mobile EMI Locker FAQs'}
            />
          </label>
          <label className={'cat-field cat-span'}>
            <span>
              {'Meta Description '}
              <small>
                {seo.description.length}
                {'/160'}
              </small>
            </span>
            <textarea
              rows={4}
              maxLength={160}
              value={seo.description}
              onChange={(Z) =>
                setSeo((X) => ({
                  ...X,
                  description: Z.target.value,
                }))
              }
              placeholder={'Describe what questions this page answers.'}
            />
          </label>
          <label className={'cat-field'}>
            <span>{'Meta Keywords'}</span>
            <input
              value={seo.keywords}
              onChange={(Z) =>
                setSeo((X) => ({
                  ...X,
                  keywords: Z.target.value,
                }))
              }
              placeholder={'EMI locker, FAQs, mobile security'}
            />
          </label>
          <label className={'cat-field'}>
            <span>{'Canonical URL'}</span>
            <input
              type={'url'}
              value={seo.canonical}
              onChange={(Z) =>
                setSeo((X) => ({
                  ...X,
                  canonical: Z.target.value,
                }))
              }
              placeholder={'https://mobileemilocker.com/faqs'}
            />
          </label>
        </div>
        <div className={'cat-search-preview'}>
          <span>{'SEARCH RESULT PREVIEW'}</span>
          <small>{seo.canonical || 'https://mobileemilocker.com/faqs'}</small>
          <strong>{seo.title || 'Mobile EMI Locker FAQs'}</strong>
          <p>
            {seo.description ||
              'Find answers to common questions about Mobile EMI Locker.'}
          </p>
        </div>
        <div className={'faq-form-footer'}>
          <Link className={'cat-cancel'} to={'/admin/faqs'}>
            {'Cancel'}
          </Link>
          <button className={'cat-save'}>
            <Save size={16} />
            {'Save SEO Details'}
          </button>
        </div>
      </form>
    </>
  )
}
