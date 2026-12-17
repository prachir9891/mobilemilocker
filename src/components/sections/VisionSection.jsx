import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

export default function VisionSection() {
  const { getSection } = useSiteData()
  const section = getSection('vision-section')
  const points = parsePipedLines(section?.items)

  return (
    <section className="about-vision mv-sec" style={{ padding: '30px 0', background: '#ffffff' }}>
      <div className="mv-grid">
        <div>
          <div className="mv-media">
            <img
              className="mv-img"
              src={section?.image || '/reference/site/images/Our-Vision.webp'}
              alt={
                section?.imageAlt ||
                'Our Vision — Aditya Gupta, Devolyt Technologies EMI Locker App Development'
              }
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div>
          <h2 className="mv-title">{section?.title || 'Our Vision'}</h2>
          <div className="mv-underline" />
          <p
            className="mv-desc"
            style={{ color: '#000' }}
            dangerouslySetInnerHTML={{
              __html:
                section?.subtitle ||
                'To make Devolyt Technologies a trusted name in EMI Locker app development.',
            }}
          />
          <ul className="mv-points">
            {points.map(([ico, html], idx) => (
              <li className="mv-point" key={idx}>
                <span className="mv-ico">{html ? ico : '★'}</span>
                <div dangerouslySetInnerHTML={{ __html: html || ico }} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
