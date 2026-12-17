import { Link } from 'react-router-dom'

export function FaqHeading({ title, description, children }) {
  return (
    <>
      {!children && (
        <Link className="faq-back" to="/admin/faqs">
          ← Back to FAQs
        </Link>
      )}
      <header className="cat-page-head">
        <div>
          <p>
            WEBSITE CONTENT <span>WEBSITE CONTENT</span>
          </p>
          <h1>{title}</h1>
          <div>{description}</div>
        </div>
        {children}
      </header>
    </>
  )
}
