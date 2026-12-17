import { parseLines, useSiteData } from '../context/SiteDataContext.jsx'

export default function MissionVision() {
  const { getSection } = useSiteData()
  const section = getSection('mission-vision-page')
  const missionPoints = parseLines(section?.items)
  const visionPoints = parseLines(section?.extraList)

  return (
    <>
      <section
        className="breadcrumb-areav2"
        style={{
          backgroundImage: `url(${section?.image || '/reference/site/images/Our-Mission-Vision.webp'})`,
        }}
      >
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="bread-titlev2">
                <h1
                  className="wow fadeInUp"
                  style={{ animationDelay: '0.2s', animationName: 'fadeInUp' }}
                >
                  {section?.title || 'Our Mission & Vision'}
                </h1>
                <p
                  className="mt20 wow fadeInUp"
                  data-wow-delay=".4s"
                  style={{
                    paddingBottom: '10px',
                    visibility: 'visible',
                    animationDelay: '0.4s',
                    animationName: 'fadeInUp',
                  }}
                >
                  {section?.subtitle ||
                    'Empowering EMI & lending businesses with scalable mobile apps, web panels, and automated device protection.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="service pad-tb">
        <div className="container">
          <div className="row">
            <div className="col-lg-4">
              <div className="image-block upset bg-shape">
                <img
                  src="/reference/site/images/Our-Mission.png"
                  alt="Our Mission"
                  className="img-fluid"
                />
              </div>
            </div>
            <div className="col-lg-8 block-1">
              <div className="common-heading text-l pl25">
                <span>Mission</span>
                <h2>{section?.kicker || 'Our Mission'}</h2>
                <p>{section?.description}</p>
                {missionPoints.length > 0 && (
                  <>
                    <h5 className="mt20 mb10">Our core mission revolves around:</h5>
                    <ul className="list-style-">
                      {missionPoints.map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ul>
                  </>
                )}
                <p>
                  We are committed to providing innovative, result-driven, and impactful technology
                  solutions that shape the future of lending businesses worldwide.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="service pad-tb">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 block-1">
              <div className="common-heading text-l pr25">
                <span>Vision</span>
                <h2>{section?.extraTitle || 'Our Vision'}</h2>
                <p>{section?.extraSubtitle}</p>
                {visionPoints.length > 0 && (
                  <>
                    <h5 className="mt20 mb10">Our vision is built on:</h5>
                    <ul className="list-style-">
                      {visionPoints.map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ul>
                  </>
                )}
                <p>
                  Our commitment is to help businesses maximize their digital potential, drive
                  efficiency, and build a strong brand presence in the competitive market.
                </p>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="image-block upset bg-shape m-mt30 mb0">
                <img
                  src="/reference/site/images/Our-Vision.webp"
                  alt="Our Vision"
                  className="img-fluid"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
