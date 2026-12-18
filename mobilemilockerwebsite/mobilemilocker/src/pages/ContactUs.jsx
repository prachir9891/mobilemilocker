import Icon from '../components/Icon.jsx'
import { parsePipedLines, useSiteData } from '../context/SiteDataContext.jsx'

function renderChipGlyph(token) {
  if (!token) return <Icon name="bolt" />
  if (token.startsWith('fab:')) return <Icon name={token.slice(4)} family="fab" />
  return <Icon name={token} />
}

export default function ContactUs() {
  const { getSection, getSetting } = useSiteData()
  const section = getSection('contact-page')
  const phone = getSetting('phone', '+91 8882653043')
  const whatsappRaw = getSetting('whatsapp', phone)
  const whatsappDigits = String(whatsappRaw).replace(/\D/g, '') || '918882653043'
  const email = getSetting('email', 'info@mobileemilocker.com')
  const address = getSetting('address', '11th Floor, Gaur City Centre, Noida, UP 201009')
  const chips = parsePipedLines(section?.extraList)
  const effectiveChips = chips.length
    ? chips
    : [
        ['bolt', 'Fast response'],
        ['shield-alt', 'Secure communication'],
      ]

  return (
    <>
      <main className="mel">
        <div className="noise" aria-hidden="true" />
        <div className="wrap">
          <div className="badge reveal">
            <Icon name="headset" />{' '}
            {section?.kicker || 'Direct contact • Fast response • Mobile EMI Locker'}
          </div>
          <h1
            className="reveal"
            dangerouslySetInnerHTML={{
              __html: section?.title || 'Contact <span class="grad">Mobile EMI Locker</span>',
            }}
          />
          <p className="sub reveal">
            {section?.subtitle ||
              'For EMI Locker app development, pricing, demos, or support — use the details below. We typically respond within minutes during working hours.'}
          </p>
          <div className="chips reveal" aria-label="Highlights">
            {effectiveChips.map(([iconToken, label], idx) => (
              <div className="chip" key={(label || iconToken) + '-' + idx}>
                {renderChipGlyph(label ? iconToken : 'bolt')} {label || iconToken}
              </div>
            ))}
          </div>
          <section className="card reveal" aria-label="Contact details">
            <div className="head">
              <div>
                <h2>{section?.extraTitle || 'Contact Details'}</h2>
                <p>
                  {section?.extraSubtitle ||
                    'Call, WhatsApp, or email us. Tap “Copy” to copy details instantly.'}
                </p>
              </div>
            </div>
            <div className="body">
              <div className="list">
                <div className="item">
                  <div className="ico call">
                    <Icon name="phone-alt" />
                  </div>
                  <div className="meta">
                    <strong>
                      Call{' '}
                      <span className="copy" data-copy={phone} role="button" tabIndex={0}>
                        <Icon name="copy" family="far" /> Copy
                      </span>
                    </strong>
                    <a href={'tel:' + phone.replace(/\s+/g, '')}>{phone}</a>
                  </div>
                </div>
                <div className="item">
                  <div className="ico wa">
                    <Icon name="whatsapp" family="fab" />
                  </div>
                  <div className="meta">
                    <strong>
                      WhatsApp{' '}
                      <span className="copy" data-copy={whatsappRaw} role="button" tabIndex={0}>
                        <Icon name="copy" family="far" /> Copy
                      </span>
                    </strong>
                    <a href={'https://wa.me/' + whatsappDigits} target="_blank" rel="noopener">
                      {whatsappRaw}
                    </a>
                  </div>
                </div>
                <div className="item">
                  <div className="ico mail">
                    <Icon name="envelope" />
                  </div>
                  <div className="meta">
                    <strong>
                      Email{' '}
                      <span className="copy" data-copy={email} role="button" tabIndex={0}>
                        <Icon name="copy" family="far" /> Copy
                      </span>
                    </strong>
                    <a href={'mailto:' + email}>{email}</a>
                  </div>
                </div>
                <div className="item">
                  <div className="ico">
                    <Icon name="map-marker-alt" />
                  </div>
                  <div className="meta">
                    <strong>
                      Office{' '}
                      <span className="copy" data-copy={address} role="button" tabIndex={0}>
                        <Icon name="copy" family="far" /> Copy
                      </span>
                    </strong>
                    <span>{address}</span>
                  </div>
                </div>
              </div>
              <div className="cta">
                <a
                  className="btnx primary"
                  href={'https://wa.me/' + whatsappDigits}
                  target="_blank"
                  rel="noopener"
                >
                  <Icon name="whatsapp" family="fab" /> WhatsApp Now
                </a>
                <a className="btnx" href={'tel:' + phone.replace(/\s+/g, '')}>
                  <Icon name="phone-alt" /> Call Now
                </a>
                <a className="btnx" href={'mailto:' + email}>
                  <Icon name="envelope-open-text" /> Email Us
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>
      <div className="toastx" id="toastx" role="status" aria-live="polite">
        Copied
      </div>
    </>
  )
}
