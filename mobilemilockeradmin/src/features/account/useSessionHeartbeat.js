import * as React from 'react'

function useSessionHeartbeat() {
  React.useEffect(() => {
    let r = Date.now(),
      d = !1
    const h = () => {
        r = Date.now()
      },
      s = async () => {
        if (!d) {
          d = !0
          try {
            const x = await (
              await fetch('/api/v1/admin/auth/session', {
                credentials: 'same-origin',
                cache: 'no-store',
              })
            ).json()
            x.authenticated &&
              (await fetch('/api/v1/admin/login-history', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                  'Content-Type': 'application/json',
                  'X-CSRF-Token': x.csrf,
                },
                body: JSON.stringify({
                  active:
                    document.visibilityState === 'visible' &&
                    Date.now() - r < 3e5,
                }),
              }))
          } catch {
          } finally {
            d = !1
          }
        }
      }
    for (const f of ['pointerdown', 'keydown', 'scroll'])
      window.addEventListener(f, h, {
        passive: !0,
      })
    ;(document.addEventListener('visibilitychange', s), s())
    const k = setInterval(s, 3e4)
    return () => {
      ;(clearInterval(k), document.removeEventListener('visibilitychange', s))
      for (const f of ['pointerdown', 'keydown', 'scroll'])
        window.removeEventListener(f, h)
    }
  }, [])
}

export { useSessionHeartbeat }
