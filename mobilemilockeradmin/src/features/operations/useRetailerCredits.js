import { useEffect, useState } from 'react'
import { requestJson } from '../../shared/api.js'

export function useRetailerCredits(revision = 0) {
  const [credits, setCredits] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      requestJson('/api/collections/settings', { signal: controller.signal }),
      requestJson('/api/collections/orders', { signal: controller.signal }),
      requestJson('/api/collections/credit-requests', { signal: controller.signal }),
    ])
      .then(([settingsRes, ordersRes, requestsRes]) => {
        const baseSetting = (settingsRes?.records || []).find(
          (item) => item.name === 'retailerCredits',
        )
        const base = Number(baseSetting?.value || 0) || 0
        const purchased = (ordersRes?.records || [])
          .filter((item) => item.status === 'completed')
          .reduce(
            (sum, item) =>
              sum +
              (Number(item.credits) ||
                { Starter: 5, Growth: 10, Professional: 25, Business: 50 }[item.package] ||
                0),
            0,
          )
        const used = (requestsRes?.records || []).length
        setCredits(Math.max(0, base + purchased - used))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [revision])

  return credits
}
