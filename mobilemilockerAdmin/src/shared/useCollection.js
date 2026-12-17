import { useCallback, useEffect, useRef, useState } from 'react'
import { requestJson, sendJson } from './api.js'
import { useWorkspace } from './components.jsx'

const revisions = new Map()

export async function fetchCollection(name, fallback, signal) {
  const { records, revision } = await requestJson('/api/collections/' + name, { signal })
  revisions.set(name, revision)
  const items = records.filter(({ id }) => id !== '__configured')
  return Array.isArray(fallback) ? items : items[0]?.value || fallback
}

export async function writeCollection(name, value) {
  const records = Array.isArray(value) ? value : [{ id: 'value', value }]
  const result = await sendJson('/api/collections/' + name, { records, revision: revisions.get(name) })
  revisions.set(name, result.revision)
  return result
}

export function useCollection(name, initialValue) {
  const { notify } = useWorkspace()
  const [value, setValue] = useState(initialValue)
  const current = useRef(initialValue)
  const changed = useRef(false)
  const pendingWrite = useRef(Promise.resolve())
  const initial = useRef(initialValue)
  const notifyRef = useRef(notify)
  notifyRef.current = notify

  useEffect(() => {
    const controller = new AbortController()
    fetchCollection(name, initial.current, controller.signal)
      .then((data) => {
        if (changed.current) return
        current.current = data
        setValue(data)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') notifyRef.current(error.message)
      })
    return () => controller.abort()
  }, [name])

  const update = useCallback(
    (change) => {
      const next =
        typeof change === 'function' ? change(current.current) : change
      changed.current = true
      current.current = next
      setValue(next)
      const previous = value
      const task = pendingWrite.current.then(() => writeCollection(name, next)).then(() => true)
      pendingWrite.current = task.catch((error) => {
        current.current = previous
        setValue(previous)
        notifyRef.current(error.message)
        return false
      })
      return pendingWrite.current
    },
    [name, value],
  )
  return [value, update]
}
