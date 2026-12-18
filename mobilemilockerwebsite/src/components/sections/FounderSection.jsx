import Icon from '../Icon.jsx'
import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

function renderSocialGlyph(token) {
  if (!token) return <Icon name="globe" />
  if (token.startsWith('fab:')) return <Icon name={token.slice(4)} family="fab" />
  return <Icon name={token} />
}

export default function FounderSection() {
  const { getSection } = useSiteData()
  const section = getSection('founder-section')
  const paragraphs = String(section?.subtitle || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  const socialLinks = parsePipedLines(section?.extraList)

  return (
    <section className="founder-sec" aria-label="Founder">
      <div className="founder-grid">
        <div className="founder-photo">
          <img
            src={section?.image || '/reference/site/images/aditya-gupta-founder-and-ceo-of-devolyt.png'}
            alt={section?.imageAlt || 'Aditya Gupta — Founder & CEO, Devolyt Technologies Private Limited'}
            width="460"
            height="560"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div>
          <h2 className="founder-head">{section?.title || "Hi, I'm Aditya Gupta"}</h2>
          {paragraphs[0] && (
            <div className="founder-copy">
              <p style={{ color: '#000' }} dangerouslySetInnerHTML={{ __html: paragraphs[0] }} />
            </div>
          )}
          {paragraphs.length > 1 && (
            <div className="founder-copy">
              {paragraphs.slice(1).map((html, idx) => (
                <p
                  key={idx}
                  style={{ paddingTop: idx === 0 ? '5px' : '10px', color: '#000' }}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              ))}
            </div>
          )}
          {socialLinks.length > 0 && (
            <div className="founder-actions">
              {socialLinks.map(([iconToken, label, href, cls = '', aria = ''], idx) => (
                <a
                  key={href + '-' + idx}
                  className={'btn-social ' + cls}
                  href={href}
                  target="_blank"
                  rel="noopener"
                  aria-label={aria || label}
                >
                  {renderSocialGlyph(iconToken)} {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
