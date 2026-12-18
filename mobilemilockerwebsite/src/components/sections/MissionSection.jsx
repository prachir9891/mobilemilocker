import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

export default function MissionSection() {
  const { getSection } = useSiteData()
  const section = getSection('mission-section')
  const points = parsePipedLines(section?.items)

  return (
    <section className="about-mission mv-sec" style={{ padding: '30px 0', background: '#f8faff' }}>
      <div className="mv-grid">
        <div>
          <h2 className="mv-title">{section?.title || 'Our Mission'}</h2>
          <div className="mv-underline" />
          <p
            className="mv-desc"
            dangerouslySetInnerHTML={{
              __html:
                section?.subtitle ||
                'To simplify EMI business operations for retailers and distributors.',
            }}
          />
          <ul className="mv-points">
            {points.map(([ico, html], idx) => (
              <li className="mv-point" key={idx}>
                <span className="mv-ico">{html ? ico : '✓'}</span>
                <div dangerouslySetInnerHTML={{ __html: html || ico }} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mv-media">
            <img
              className="mv-img"
              src={section?.image || '/reference/site/images/Our-Mission.png'}
              alt={section?.imageAlt || 'Our Mission — Devolyt Technologies'}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
