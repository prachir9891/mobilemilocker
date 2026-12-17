import { Link } from 'react-router-dom'
import { Plus } from '../../shared/icons.js'

export function TagHeading({ title, editingForm }) {
  return (
    <header className="cat-page-head">
      <div>
        <p>
          BLOG MANAGEMENT <span>WEBSITE CONTENT</span>
        </p>
        <h1>{title}</h1>
        <div>Connect your stories with the right topics.</div>
      </div>
      <Link
        className="cat-save"
        to={editingForm ? '/admin/blog-tags' : '/admin/blog-tags/create'}
      >
        {editingForm ? (
          'Back to Tags'
        ) : (
          <>
            <Plus size={17} />
            Create Tag
          </>
        )}
      </Link>
    </header>
  )
}
