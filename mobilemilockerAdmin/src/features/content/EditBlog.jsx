import { useParams } from 'react-router-dom'
import { BlogEditor } from './BlogEditor.jsx'

export function EditBlog() {
  const { blogId } = useParams()
  return <BlogEditor blogId={blogId} />
}
