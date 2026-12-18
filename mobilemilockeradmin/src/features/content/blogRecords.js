import * as React from 'react'
import { requestJson, sendJson } from '../../shared/api.js'
let blogRecords = []
let revision
const subscribers = new Set()
const emit = () => subscribers.forEach(notify => notify())
async function loadBlogs() {
  const result = await requestJson('/api/collections/blogs')
  revision = result.revision
  blogRecords = result.records.filter(item => !item.configured)
  emit()
}
function useBlogRecords() {
  return React.useSyncExternalStore(notify => { subscribers.add(notify); return () => subscribers.delete(notify) }, () => blogRecords)
}
const findBlog = id => blogRecords.find(item => item.id === id)
async function saveBlog(values) {
  const { record } = await sendJson('/api/collections/blogs' + (values.id ? '?id=' + encodeURIComponent(values.id) : ''), values)
  blogRecords = blogRecords.some(item => item.id === record.id) ? blogRecords.map(item => item.id === record.id ? record : item) : [...blogRecords, record]
  emit()
  return record
}
async function attempt(action) {
  try { await action(); return true } catch (error) { window.dispatchEvent(new CustomEvent('blog-error', { detail: error.message })); return false }
}
const toggleBlog = id => attempt(async () => { const item = findBlog(id); await saveBlog({ ...item, enabled: !item.enabled }) })
const deleteBlog = id => attempt(async () => { await sendJson('/api/collections/blogs?id=' + encodeURIComponent(id), {}, 'DELETE'); blogRecords = blogRecords.filter(item => item.id !== id); emit() })
const reorderBlog = (id, index) => attempt(async () => {
  // Refresh the revision before a collection-level ordering operation.
  await loadBlogs()
  const next = [...blogRecords]
  const position = next.findIndex(item => item.id === id)
  if (position < 0) return
  const [item] = next.splice(position, 1)
  next.splice(Math.max(0, Math.min(next.length, index)), 0, item)
  await sendJson('/api/collections/blogs', { records: next, revision })
  await loadBlogs()
})
export { loadBlogs, useBlogRecords, findBlog, saveBlog, toggleBlog, deleteBlog, reorderBlog }
