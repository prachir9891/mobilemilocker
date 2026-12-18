import { useState } from 'react'
import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function BlogCards({ listing = false }) {
  const { blogs, categories, tags, getSection, openDetail, loading, error } = useSiteData()
  const header = getSection('blogs-header')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedTag, setSelectedTag] = useState('All')

  const filteredBlogs = listing
    ? blogs.filter((blog) => {
        const matchesCat =
          selectedCategory === 'All' ||
          String(blog.category || '').toLowerCase() === selectedCategory.toLowerCase()
        const blogTags = Array.isArray(blog.tags) ? blog.tags : []
        const matchesTag =
          selectedTag === 'All' ||
          blogTags.some((t) => String(t || '').toLowerCase() === selectedTag.toLowerCase())
        return matchesCat && matchesTag
      })
    : blogs

  const visibleBlogs = listing ? filteredBlogs : filteredBlogs.slice(0, 4)

  function handleOpenBlog(event, blog) {
    event.preventDefault()
    event.stopPropagation()
    openDetail({
      title: blog.title,
      image: blog.image,
      category: blog.category,
      author: blog.author,
      date: blog.date,
      html: blog.long && /<[a-z][\s\S]*>/i.test(blog.long) ? blog.long : '',
      description: blog.long || blog.short,
      faqs: blog.faqs,
      blogSlug: blog.slug,
      ctaUrl: '/contact-us',
      ctaLabel: 'Consult With Us',
    })
  }

  return (
    <section
      id="blog-section"
      className={listing ? 'blogz in' : 'blogz'}
      aria-label="Latest Blogs"
      style={listing ? { paddingTop: 100 } : undefined}
    >
      <div className="blogz-wrap">
        <div className="blogz-head">
          <div>
            <h2
              className="blogz-title"
              dangerouslySetInnerHTML={{
                __html:
                  header?.title ||
                  'Mobile EMI Locker - <span>Blogs</span> <span style="font-weight:900">Insights, Trends, Tips</span>',
              }}
            />
          </div>
          {!listing && (
            <a className="blogz-all" href={header?.ctaUrl || '/blog'}>
              {header?.ctaText || 'View All'}
            </a>
          )}
        </div>
        {listing && (categories.length > 0 || tags.length > 0) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All')
                setSelectedTag('All')
              }}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                border: '1px solid #0c53d8',
                background: selectedCategory === 'All' && selectedTag === 'All' ? '#0c53d8' : '#fff',
                color: selectedCategory === 'All' && selectedTag === 'All' ? '#fff' : '#0c53d8',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              All ({blogs.length})
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id || cat.slug || cat.name}
                onClick={() =>
                  setSelectedCategory((cur) => (cur === cat.name ? 'All' : cat.name))
                }
                style={{
                  padding: '6px 14px',
                  borderRadius: '999px',
                  border: '1px solid #cfd9e8',
                  background: selectedCategory === cat.name ? '#0c53d8' : '#fff',
                  color: selectedCategory === cat.name ? '#fff' : '#243247',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {cat.name}
              </button>
            ))}
            {tags.map((tag) => (
              <button
                type="button"
                key={tag.id || tag.slug || tag.name}
                onClick={() => setSelectedTag((cur) => (cur === tag.name ? 'All' : tag.name))}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: '1px solid #e1e8f2',
                  background: selectedTag === tag.name ? '#16243b' : '#f4f7fc',
                  color: selectedTag === tag.name ? '#fff' : '#4a5a75',
                  fontWeight: 500,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                #{tag.name}
              </button>
            ))}
          </div>
        )}
        {loading && !visibleBlogs.length ? (
          <p role="status">Loading articles…</p>
        ) : error && !visibleBlogs.length ? (
          <p role="alert">{error}</p>
        ) : !visibleBlogs.length ? (
          <p role="status">No blog articles match this selection.</p>
        ) : (
          <div className="blogz-grid" aria-label="Blog cards">
            {visibleBlogs.map((blog) => (
              <article className="blogz-card" key={blog.id || blog.slug || blog.title}>
                <a
                  className="blogz-media"
                  href="#"
                  aria-label={'Read ' + blog.title}
                  onClick={(event) => handleOpenBlog(event, blog)}
                >
                  <img
                    src={blog.image || '/reference/site/images/EMI-Locker-App-Business-Growth-in-India-Market.webp'}
                    alt={blog.title}
                    loading="lazy"
                  />
                </a>
                <div className="blogz-body">
                  <h3 className="blogz-h">{blog.title}</h3>
                  <p className="blogz-d">{blog.short}</p>
                  <a className="blogz-btn" href="#" onClick={(event) => handleOpenBlog(event, blog)}>
                    Read More
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
