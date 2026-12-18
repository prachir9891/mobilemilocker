import Icon from '../Icon.jsx'
import { parseLines, parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

function buildPlanFeatures(plan) {
  if (plan.featuresOrder) {
    return parsePipedLines(plan.featuresOrder).map(([label, state]) => ({
      label,
      included: state !== 'excluded',
    }))
  }
  const inc = parseLines(plan.includedFeatures).map((label) => ({ label, included: true }))
  const exc = parseLines(plan.excludedFeatures).map((label) => ({ label, included: false }))
  return [...inc, ...exc]
}

export default function Plans() {
  const { pricingPlans, getSection, loading, error } = useSiteData()
  const header = getSection('pricing-header')

  return (
    <section id="mel-pricing" className="mel-pricing">
      <div className="mel-wrap">
        <header className="mel-head">
          <div className="mel-kicker">
            {header?.kicker || 'Transparent Pricing • One‑Time Cost • 1‑Year Included'}
          </div>
          <h2>{header?.title || 'Choose Your Mobile EMI Locker Plan'}</h2>
          <p
            dangerouslySetInnerHTML={{
              __html:
                header?.subtitle ||
                'Get complete ready‑made apps for Distributors, Retailers &amp; Customers with one powerful Super Admin Panel. Each plan includes 1‑year server, support, and maintenance — no hidden cost, full setup done for you.',
            }}
          />
        </header>
        {loading && !pricingPlans.length ? (
          <p style={{ textAlign: 'center' }} role="status">
            Loading pricing plans…
          </p>
        ) : error && !pricingPlans.length ? (
          <p style={{ textAlign: 'center', color: '#c44f69' }} role="alert">
            {error}
          </p>
        ) : !pricingPlans.length ? (
          <p style={{ textAlign: 'center' }} role="status">
            No pricing plans published yet.
          </p>
        ) : (
          <div className="mel-grid">
            {pricingPlans.map((plan) => {
              const features = buildPlanFeatures(plan)
              const techChips = String(plan.techStack || '')
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean)
              const isFeatured = plan.featured === true || plan.featured === 'true'
              return (
                <article
                  key={plan.id || plan.name}
                  className={'mel-card' + (isFeatured ? ' mel-featured' : '')}
                >
                  {isFeatured && plan.badge && (
                    <div className="mel-featured-badge">{plan.badge}</div>
                  )}
                  <div className="mel-top">
                    <span className="mel-pill">{plan.name}</span>
                    <h3 className="mel-price">
                      {!plan.currency || plan.currency === '₹' ? (
                        <Icon name="rupee-sign" />
                      ) : (
                        <span>{plan.currency}</span>
                      )}{' '}
                      {plan.price} <small>{plan.billingCycle || '/ one-time'}</small>
                    </h3>
                    {plan.subtitle && <p className="mel-sub">{plan.subtitle}</p>}
                  </div>
                  <ul className="mel-list">
                    {features.map((feat, idx) => (
                      <li key={idx} className={feat.included ? undefined : 'off'}>
                        {feat.included ? (
                          <Icon name="check-circle" />
                        ) : (
                          <Icon name="times-circle" family="far" />
                        )}{' '}
                        {feat.label}
                      </li>
                    ))}
                  </ul>
                  {techChips.length > 0 && (
                    <div className="mel-stack">
                      <div className="mel-stack-title">Technology Stack</div>
                      <div className="mel-chips">
                        {techChips.map((chip) => (
                          <span key={chip}>{chip}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <a
                    href={plan.ctaUrl || '/mobile-emi-locker-app-development'}
                    className="mel-cta"
                  >
                    {plan.ctaText || 'View more Details'}
                  </a>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
