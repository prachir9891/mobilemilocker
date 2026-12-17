import { useEffect, useLayoutEffect, useRef } from 'react'

const focusable =
  'a[href], button:not(:disabled), input:not(:disabled), select, textarea, summary, [tabindex="0"]'
const revealTargets =
  '#blog-section, #case-studies, #why-choose-us, #cta-consult, .faq-ultra, .emi-card, .reveal'
const tiltTargets = '.emi-card, .wcu-feature-grid li'

function setDropdown(toggle, open) {
  toggle.setAttribute('aria-expanded', String(open))
  toggle.classList.toggle('show', open)
  toggle.nextElementSibling?.classList.toggle('show', open)
}

function closeDropdowns(except) {
  document.querySelectorAll('[data-bs-toggle="dropdown"][aria-expanded="true"]').forEach((toggle) => {
    if (toggle !== except && !toggle.parentElement.contains(except)) setDropdown(toggle, false)
  })
}

function trapFocus(event, panel) {
  if (event.key !== 'Tab') return
  const items = Array.from(panel.querySelectorAll(focusable)).filter(
    (element) => element.getClientRects().length,
  )
  const first = items[0]
  const last = items.at(-1)
  const current = document.activeElement
  if (
    !first ||
    (event.shiftKey && (current === first || current === panel)) ||
    (!event.shiftKey && current === last) ||
    !panel.contains(current)
  ) {
    event.preventDefault()
    const next = event.shiftKey ? (last ?? panel) : (first ?? panel)
    next.focus()
  }
}

function showToast(message, state) {
  const toast = document.getElementById('toastx')
  if (!toast) return
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(state.timer)
  state.timer = setTimeout(() => toast.classList.remove('show'), 1500)
}

async function copyContact(value, state) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
    } else {
      const field = document.createElement('textarea')
      field.value = value
      field.style.position = 'fixed'
      field.style.left = '-10000px'
      const previous = document.activeElement
      document.body.append(field)
      field.select()
      const copied = document.execCommand('copy')
      field.remove()
      previous?.focus()
      if (!copied) throw new Error('Copy unavailable')
    }
    showToast('Copied: ' + value, state)
  } catch {
    showToast('Copy failed', state)
  }
}

function getCardDetail(card) {
  return {
    title: card.querySelector('h3')?.textContent.trim(),
    description: card.querySelector('p')?.textContent.trim(),
  }
}

export function useInterface(overlay, setOverlay, setDetail) {
  const opener = useRef(null)

  useLayoutEffect(() => {
    if (!overlay) return
    const panel = document.getElementById(overlay)
    if (!panel) return
    const isModal = panel.classList.contains('modal')
    const overflow = document.body.style.overflow
    const padding = document.body.style.paddingRight
    const removedScrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (removedScrollbar > 0) document.body.style.paddingRight = removedScrollbar + 'px'
    if (isModal) panel.style.display = 'block'
    panel.setAttribute('role', 'dialog')
    panel.setAttribute('aria-modal', 'true')
    panel.classList.add('show')
    panel.focus({ preventScroll: true })

    function keydown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOverlay('')
      } else {
        trapFocus(event, panel)
      }
    }

    document.addEventListener('keydown', keydown)
    return () => {
      document.removeEventListener('keydown', keydown)
      document.body.style.overflow = overflow
      document.body.style.paddingRight = padding
      panel.classList.remove('show')
      panel.removeAttribute('role')
      panel.removeAttribute('aria-modal')
      if (isModal) panel.style.removeProperty('display')
      opener.current?.focus({ preventScroll: true })
    }
  }, [overlay, setOverlay])

  useEffect(() => {
    const state = { timer: undefined }
    const controller = new AbortController()
    const { signal } = controller

    function click(event) {
      if (!(event.target instanceof Element)) return
      const element = event.target
      const copy = element.closest('[data-copy]')
      if (copy) {
        void copyContact(copy.dataset.copy, state)
        return
      }
      if (element.closest('[data-bs-dismiss], [data-close-overlay]')) {
        setOverlay('')
        return
      }

      const dropdown = element.closest('[data-bs-toggle="dropdown"]')
      if (dropdown) {
        event.preventDefault()
        closeDropdowns(dropdown)
        setDropdown(dropdown, dropdown.getAttribute('aria-expanded') !== 'true')
        return
      }
      if (!element.closest('.dropdown-menu') || element.closest('a[href]')) closeDropdowns()

      const toggle = element.closest('[data-bs-toggle="offcanvas"]')
      if (toggle) {
        const id =
          (toggle.getAttribute('aria-controls') || toggle.getAttribute('href')?.split('#')[1]) ?? ''
        if (document.getElementById(id)) {
          event.preventDefault()
          if (!toggle.closest('.offcanvas')) opener.current = toggle
          setOverlay(id)
          return
        }
      }

      const cardLink = element.closest('.cs-card a[href="#"], .blogz-card a[href="#"]')
      if (cardLink) {
        event.preventDefault()
        opener.current = cardLink
        setDetail(getCardDetail(cardLink.closest('article')))
        setOverlay('card-detail')
        return
      }

      const reel = element.closest('[data-url].vg-reel')
      if (reel && !element.closest('a')) window.open(reel.dataset.url, '_blank', 'noopener,noreferrer')

      const locationLink = element.closest('.offcanvas a[href]')
      if (
        locationLink &&
        locationLink.origin === location.origin &&
        locationLink.pathname === location.pathname
      )
        setOverlay('')
    }

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add(entry.target.classList.contains('reveal') ? 'show' : 'in')
          reveal.unobserve(entry.target)
        }
      },
      { threshold: 0.08 },
    )
    const observeTargets = () => {
      document.querySelectorAll(revealTargets).forEach((element) => {
        if (!element.classList.contains('show') && !element.classList.contains('in')) {
          reveal.observe(element)
        }
      })
    }
    observeTargets()

    const observer = new MutationObserver(() => observeTargets())
    observer.observe(document.body, { childList: true, subtree: true })

    function handleOpenDetail(event) {
      if (!event?.detail) return
      setDetail(event.detail)
      setOverlay('card-detail')
    }
    window.addEventListener('site:open-detail', handleOpenDetail, { signal })

    const header = document.querySelector('.navfix')
    function updateHeader() {
      header?.classList.toggle('sticky', window.scrollY >= 80)
    }
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true, signal })

    document.querySelectorAll(tiltTargets).forEach((card) => {
      let frame
      const isApp = card.classList.contains('emi-card')
      card.addEventListener(
        'pointermove',
        (event) => {
          if (
            event.pointerType !== 'mouse' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
          )
            return
          const box = card.getBoundingClientRect()
          const x = (event.clientX - box.left) / box.width - 0.5
          const y = (event.clientY - box.top) / box.height - 0.5
          cancelAnimationFrame(frame)
          frame = requestAnimationFrame(() => {
            card.style.transform = isApp
              ? 'rotateX(' + -y * 2 + 'deg) rotateY(' + x * 3 + 'deg) translateY(0)'
              : 'translateY(-4px) rotateX(' + -y * 3 + 'deg) rotateY(' + x * 5 + 'deg)'
          })
        },
        { signal },
      )
      card.addEventListener(
        'pointerleave',
        () => {
          cancelAnimationFrame(frame)
          card.style.removeProperty('transform')
        },
        { signal },
      )
    })

    document.addEventListener('click', click, { signal })
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') closeDropdowns()
        if (!(event.target instanceof HTMLElement)) return
        if (event.key !== 'Enter' && event.key !== ' ') return
        if (event.target.matches('.vg-reel[tabindex], [data-copy][role="button"]')) {
          event.preventDefault()
          event.target.click()
        }
      },
      { signal },
    )
    document.addEventListener(
      'toggle',
      (event) => {
        const detail = event.target
        const container = detail.closest?.('#faq-container')
        if (container && detail.open) {
          container.querySelectorAll('details[open]').forEach((item) => {
            if (item !== detail) item.open = false
          })
        }
      },
      { capture: true, signal },
    )

    return () => {
      controller.abort()
      reveal.disconnect()
      observer.disconnect()
      clearTimeout(state.timer)
    }
  }, [setOverlay, setDetail])
}
