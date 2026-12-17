import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function VideoGallery() {
  const { videos, getSection, loading, error } = useSiteData()
  const header = getSection('video-gallery-header')

  return (
    <section id="video-gallery" className="vg" aria-label="Instagram Episodes">
      <div className="vg-wrap">
        <header className="vg-head">
          <h2
            className="vg-title"
            dangerouslySetInnerHTML={{
              __html: header?.title || 'Watch the <span>Mobile EMI Locker</span> Episodes',
            }}
          />
          <p className="vg-sub">
            {header?.subtitle ||
              'All episodes are in vertical reel format. Tap any card to open it on Instagram.'}
          </p>
        </header>
        {loading && !videos.length ? (
          <p className="vg-sub" role="status">
            Loading video episodes…
          </p>
        ) : error && !videos.length ? (
          <p className="vg-sub" role="alert">
            {error}
          </p>
        ) : !videos.length ? (
          <p className="vg-sub" role="status">
            No video episodes published yet.
          </p>
        ) : (
          <div className="vg-reels" aria-label="Instagram Reels">
            {videos.map((video) => {
              const title = video.title || video.name
              const embedUrl =
                video.embedUrl ||
                (video.url ? video.url.replace(/\/?$/, '/embed/') : '')
              return (
                <article
                  key={video.id || title}
                  className="vg-reel"
                  tabIndex={0}
                  role="link"
                  data-url={video.url}
                  aria-label={title}
                >
                  <div className="vg-reel-frame">
                    <iframe
                      title={title}
                      src={embedUrl}
                      loading="lazy"
                      allowFullScreen
                      scrolling="no"
                    />
                  </div>
                  <div className="vg-reel-meta">
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vg-reel-title-link"
                    >
                      <div className="vg-reel-title">{title}</div>
                      <div className="vg-reel-open">{video.ctaLabel || 'Open on Instagram'}</div>
                    </a>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
