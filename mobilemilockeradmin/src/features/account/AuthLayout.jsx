import { Link } from 'react-router-dom'

export function AuthLayout({ title, description, children }) {
  return (
    <main className="reference-auth">
      <section className="reference-visual">
        <div className="reference-sale-photo">
          <img
            src="/admin/assets/retailer-emi-sale.png"
            alt="Mobile shop retailer handing a smartphone to a customer on EMI"
          />
        </div>
        <span className="reference-sphere sphere-a" />
        <span className="reference-sphere sphere-b" />
        <span className="reference-ring" />
      </section>
      <section className="reference-right">
        <div className="reference-form">
          <Link to="/" className="reference-logo">
            <img className="devolyt-logo" src="/admin/assets/devolyt-logo.jpeg" alt="Devolyt Technologies" />
          </Link>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
          {children}
        </div>
        <div className="reference-copyright">
          Copyright © 2026 - Mobile EMI Locker App Design &amp; Developed By{' '}
          <a href="https://devolyt.com/" target="_blank" rel="noreferrer">
            Devolyt Technologies
          </a>{' '}
          Private Limited
        </div>
      </section>
    </main>
  )
}
