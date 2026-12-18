import { useEffect, useState } from 'react'
import { requestJson } from '../../shared/api.js'

export function useCustomerDirectory() {
  const [state, setState] = useState({ drafts: [], loading: true, error: '' })
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    requestJson('/api/collections/enrollments', { signal: controller.signal })
      .then(({ records }) => {
        const drafts = records.map((record) => {
          const rawStatus = String(record.status || 'draft').toLowerCase()
          const category = record.category || (rawStatus === 'active' || rawStatus === 'completed' ? rawStatus : 'pending')
          const status =
            rawStatus === 'completed'
              ? 'Removed'
              : rawStatus === 'active'
                ? 'Locked'
                : 'Draft'
          return {
            ...record,
            name: String(record.name || 'Unnamed customer'),
            mobile: String(record.mobile || ''),
            brand: String(record.brand || ''),
            model: String(record.model || record.type || 'Device setup'),
            imei: String(record.imei || ''),
            imei2: String(record.imei2 || ''),
            category,
            status,
            keyType: record.keyType || 'standard',
            mandate: Boolean(record.mandate),
            isDraft: rawStatus === 'draft',
          }
        })
        setState({ drafts, loading: false, error: '' })
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ drafts: [], loading: false, error: error.message })
      })
    return () => controller.abort()
  }, [revision])

  return {
    ...state,
    refresh: () => setRevision((value) => value + 1),
    find: (id) => state.drafts.find((draft) => draft.id === id),
  }
}
