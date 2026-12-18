import * as React from 'react'
import { Outlet } from 'react-router-dom'
import { useCollection } from '../../shared/useCollection.js'
const slugifyTag = (r) =>
    r
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s-]+/g, '-'),
  initialTags = [],
  initialTagForm = {
    name: '',
    slug: '',
    description: '',
    title: '',
    meta: '',
    keywords: '',
  }
export function TagWorkspace() {
  const [form, setForm] = React.useState(initialTagForm)
  const [slugEdited, setSlugEdited] = React.useState(false)
  const [tags, setTags] = useCollection('tags', initialTags)
  const [query, setQuery] = React.useState('')
  const [editing, setEditing] = React.useState(null)
  const [notice, setNotice] = React.useState('')

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'name' && !slugEdited ? { slug: slugifyTag(value) } : {}),
    }))
  }

  function reset() {
    setForm(initialTagForm)
    setSlugEdited(false)
    setEditing(null)
    setNotice('')
  }

  const filteredTags = tags.filter(({ name, slug }) =>
    (name + ' ' + slug).toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="cat-page tag-page">
      <Outlet
        context={{
          form,
          setForm,
          setSlugEdited,
          tags,
          setTags,
          query,
          setQuery,
          editing,
          setEditing,
          notice,
          setNotice,
          updateField,
          reset,
          filteredTags,
        }}
      />
    </div>
  )
}
export { initialTagForm, slugifyTag }
