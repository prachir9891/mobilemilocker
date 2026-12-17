import Icon from '../Icon.jsx'
import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

function renderConsultGlyph(token) {
  if (!token) return <Icon name="check" />
  if (token.startsWith('fab:')) return <Icon name={token.slice(4)} family="fab" />
  if (token.startsWith('raw:')) return <i className={token.slice(4)} />
  return <Icon name={token} />
}

export default function Consultation() {
  const { getSection, getSetting } = useSiteData()
  const section = getSection('consultation-cta')
  const items = parsePipedLines(section?.items)
  const phone = getSetting('phone', '+91 8882653043')
  const whatsapp = String(getSetting('whatsapp', '918882653043')).replace(/\D/g, '') || '918882653043'

  const ctaUrl = section?.ctaUrl || 'tel:' + phone.replace(/\s+/g, '')
  const ctaText = section?.ctaText || 'Call: ' + phone
  const secondaryUrl = section?.secondaryCtaUrl || 'https://wa.me/' + whatsapp
  const secondaryText = section?.secondaryCtaText || 'Chat on WhatsApp'

  return (
    <section
      id="cta-consult"
      className="cta-premium"
      aria-label="Mobile EMI Locker — Expert Consultation"
    >
      <div className="cta-bg" aria-hidden="true">
        <div className="glow-circle g1" />
        <div className="glow-circle g2" />
      </div>
      <div className="cta-container">
        <div className="cta-inner">
          <div className="cta-left">
            <h2
              className="cta-heading"
              dangerouslySetInnerHTML={{
                __html: section?.title || 'Start Your <span>Mobile EMI Locker</span> Journey',
              }}
            />
            <ul className="cta-feature-list">
              {items.map(([iconToken, label], idx) => (
                <li key={(label || iconToken) + '-' + idx}>
                  {renderConsultGlyph(label ? iconToken : 'check')} {label || iconToken}
                </li>
              ))}
            </ul>
          </div>
          <div className="cta-right">
            <div className="cta-glass">
              <div className="cta-icon">
                <Icon name="headset" />
              </div>
              <h3>{section?.kicker || 'Contact Our Team'}</h3>
              <p>
                {section?.subtitle ||
                  'Need help or have questions about your EMI Locker App? Connect with us instantly — our team is ready to assist you.'}
              </p>
              <div className="cta-buttons">
                <a href={ctaUrl} className="cta-btn call-btn">
                  <Icon name="phone-alt" /> {ctaText}
                </a>
                <a
                  href={secondaryUrl}
                  target="_blank"
                  rel="noopener"
                  className="cta-btn whatsapp-btn"
                >
                  <Icon name="whatsapp" family="fab" /> {secondaryText}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
