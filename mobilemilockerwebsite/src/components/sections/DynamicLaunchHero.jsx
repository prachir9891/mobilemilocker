import Icon from '../Icon.jsx'
import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

function renderFeatureGlyph(token) {
  if (!token) return <Icon name="shield-alt" />
  if (token.startsWith('raw:')) return <i className={token.slice(4)} />
  if (token.startsWith('fab:')) return <Icon name={token.slice(4)} family="fab" />
  return <Icon name={token} />
}

export default function DynamicLaunchHero({ sectionKey, paddingTop = '100px' }) {
  const { getSection, loading, error } = useSiteData()
  const section = getSection(sectionKey)

  if (loading && !section) {
    return (
      <section id="launch-emi" className="launch-emi" style={{ paddingTop }}>
        <div className="launch-wrap">
          <p className="launch-sub" role="status">
            Loading platform overview…
          </p>
        </div>
      </section>
    )
  }

  if (!section) {
    if (error) {
      return (
        <section id="launch-emi" className="launch-emi" style={{ paddingTop }}>
          <div className="launch-wrap">
            <p className="launch-sub" role="alert">
              {error}
            </p>
          </div>
        </section>
      )
    }
    return null
  }

  const stats = parsePipedLines(section.items)
  const pills = parsePipedLines(section.extraList)

  return (
    <section id="launch-emi" className="launch-emi" style={{ paddingTop }}>
      <div className="launch-orbs" aria-hidden="true">
        <span className="orb o1" />
        <span className="orb o2" />
        <span className="orb o3" />
      </div>
      <div className="launch-wrap">
        <div className="launch-layout">
          <div className="launch-left">
            <h2
              className="launch-title"
              dangerouslySetInnerHTML={{ __html: section.title || section.name || '' }}
            />
            {section.subtitle && (
              <p
                className="launch-sub"
                dangerouslySetInnerHTML={{ __html: section.subtitle }}
              />
            )}
            {stats.length > 0 && (
              <div className="launch-stats" aria-label="Devolyt highlights">
                {stats.map(([num, suffix = '', label = '', flag = ''], idx) => (
                  <div
                    className={'lstat' + (flag === 'desktopOnly' ? ' lstat-desktop-only' : '')}
                    key={label + '-' + idx}
                  >
                    <div className="lnum">
                      {num}
                      <span>{suffix}</span>
                    </div>
                    <div className="llbl">{label}</div>
                    <span className="lshine" />
                  </div>
                ))}
              </div>
            )}
            <div className="launch-divider" />
            {pills.length > 0 && (
              <div className="launch-pill-grid">
                {pills.map(([iconToken, label], idx) => (
                  <div className="launch-pill" key={(label || iconToken) + '-' + idx}>
                    {renderFeatureGlyph(label ? iconToken : 'check')}
                    <span>{label || iconToken}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {section.image && (
            <aside className="launch-visual" aria-label="Launch visual">
              <div className="launch-visual-frame">
                <img
                  src={section.image}
                  alt={section.imageAlt || section.name || 'Mobile EMI Locker preview'}
                  loading="lazy"
                  decoding="async"
                  className="launch-visual-img"
                />
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  )
}

