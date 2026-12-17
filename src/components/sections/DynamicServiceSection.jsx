import Icon from '../Icon.jsx'
import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

function renderServiceGlyph(token) {
  if (!token) return <Icon name="check" />
  if (token.startsWith('raw:')) return <i className={token.slice(4)} />
  if (token.startsWith('fab:')) return <Icon name={token.slice(4)} family="fab" />
  return <Icon name={token} />
}

export default function DynamicServiceSection({ slug }) {
  const { getService, loading } = useSiteData()
  const service = getService(slug)

  if (loading && !service) return null
  if (!service) return null

  const leftItems = parsePipedLines(service.featuresLeft)
  const rightItems = parsePipedLines(service.featuresRight)

  const contentBlock = (
    <div>
      {service.kicker && <span className="kicker">{service.kicker}</span>}
      <h2 id={service.sectionId || service.slug}>{service.name}</h2>
      {service.description && <p className="lead">{service.description}</p>}
      {(leftItems.length > 0 || rightItems.length > 0) && (
        <div className="features-2col">
          {leftItems.length > 0 && (
            <ul className="features">
              {leftItems.map(([iconToken, text], idx) => (
                <li key={(text || iconToken) + '-l-' + idx}>
                  {renderServiceGlyph(text ? iconToken : 'check')} {text || iconToken}
                </li>
              ))}
            </ul>
          )}
          {rightItems.length > 0 && (
            <ul className="features">
              {rightItems.map(([iconToken, text], idx) => (
                <li key={(text || iconToken) + '-r-' + idx}>
                  {renderServiceGlyph(text ? iconToken : 'check')} {text || iconToken}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )

  const visualBlock = (
    <div className="illus">
      <img
        className="brand-illus-img"
        src={service.image}
        alt={service.imageAlt || service.kicker || service.name}
        loading="lazy"
      />
    </div>
  )

  return (
    <section
      className={'section ' + (service.sectionClass || 's1')}
      aria-labelledby={service.sectionId || service.slug}
    >
      <div className="wrap split">
        {service.imageFirst ? (
          <>
            {visualBlock}
            {contentBlock}
          </>
        ) : (
          <>
            {contentBlock}
            {visualBlock}
          </>
        )}
      </div>
    </section>
  )
}

