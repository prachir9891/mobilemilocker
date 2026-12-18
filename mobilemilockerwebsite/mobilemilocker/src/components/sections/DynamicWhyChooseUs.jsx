import Icon from '../Icon.jsx'
import WhyChooseUsStats from './WhyChooseUsStats.jsx'
import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

function renderBulletGlyph(token) {
  if (!token) return <Icon name="shield-alt" />
  if (token.startsWith('raw:')) return <i className={token.slice(4)} />
  if (token.startsWith('fab:')) return <Icon name={token.slice(4)} family="fab" />
  return <Icon name={token} />
}

export default function DynamicWhyChooseUs({ sectionKey = 'why-choose-us', showStats = true }) {
  const { getSection, loading, error } = useSiteData()
  const section = getSection(sectionKey)

  if (loading && !section) {
    return (
      <section id="why-choose-us" className="wcu" aria-label="Why Choose Us">
        <div className="wcu-wrap">
          <p className="wcu-sub" role="status">
            Loading highlights…
          </p>
        </div>
      </section>
    )
  }

  if (!section) {
    if (error) {
      return (
        <section id="why-choose-us" className="wcu" aria-label="Why Choose Us">
          <div className="wcu-wrap">
            <p className="wcu-sub" role="alert">
              {error}
            </p>
          </div>
        </section>
      )
    }
    return null
  }

  const features = parsePipedLines(section.extraList)

  return (
    <section id="why-choose-us" className="wcu" aria-label="Why Choose Us">
      <div className="wcu-orbs" aria-hidden="true">
        <span className="orb o1" />
        <span className="orb o2" />
        <span className="orb o3" />
        <span className="orb o4" />
      </div>
      <div className="wcu-wrap">
        <header className="wcu-head">
          <h2
            className="wcu-title"
            dangerouslySetInnerHTML={{ __html: section.title || section.name || '' }}
          />
          {section.subtitle && (
            <p className="wcu-sub" dangerouslySetInnerHTML={{ __html: section.subtitle }} />
          )}
        </header>
        {showStats && <WhyChooseUsStats />}
        <div className="wcu-grid">
          <div className="wcu-media" aria-hidden="true">
            <div className="wcu-frame">
              <img
                src={section.image || '/reference/site/images/why-choose-us.webp'}
                alt={section.imageAlt || ''}
                loading="lazy"
              />
            </div>
          </div>
          <div className="wcu-content">
            <div className="wcu-right">
              <div className="wcu-right-left">
                <ul className="wcu-feature-grid" aria-label="Why Choose Us highlights">
                  {features.map(([iconToken, text], idx) => (
                    <li key={(text || iconToken) + '-' + idx}>
                      {renderBulletGlyph(text ? iconToken : 'check')} {text || iconToken}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

