'use client'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type {
  ComponentType,
  FocusEvent as ReactFocusEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  SVGProps,
} from 'react'

export type GlideTab = {
  key: string
  label: string
  icon?: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>
}

type Props = {
  items: GlideTab[]
  selected: string
  onSelect: (key: string) => void
  label: string
}

type PillMode = 'mount' | 'animate' | 'instant' | 'drag'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function GlidePillTabs({ items, selected, onSelect, label }: Props) {
  const trackRef = useRef<HTMLElement>(null)
  const activePillRef = useRef<HTMLSpanElement>(null)
  const hoverPillRef = useRef<HTMLSpanElement>(null)
  const tabEls = useRef(new Map<string, HTMLButtonElement>())
  const itemsRef = useRef(items)
  const dispatchRef = useRef(onSelect)
  const selectedRef = useRef(selected)
  const placedRef = useRef(false)
  const hoverShownRef = useRef(false)
  const hoverVisibleRef = useRef(false)
  const pointerInsideRef = useRef(false)
  const suppressClickRef = useRef(false)
  const settleTimerRef = useRef<number | null>(null)
  const dragRef = useRef<{
    pointerId: number
    x: number
    y: number
    dragging: boolean
  } | null>(null)

  itemsRef.current = items
  dispatchRef.current = onSelect
  selectedRef.current = selected

  const setActivePosition = (el: HTMLElement, mode: PillMode) => {
    const pill = activePillRef.current
    if (!pill) return
    pill.classList.toggle('is-animated', mode === 'animate')
    pill.classList.toggle('is-instant', mode === 'instant' || mode === 'mount' || mode === 'drag')
    pill.style.transform = `translateX(${el.offsetLeft}px)`
    pill.style.width = `${el.offsetWidth}px`
    pill.style.opacity = '1'
    if (mode === 'mount') {
      trackRef.current?.setAttribute('data-ready', '')
    }
  }

  const hideHover = () => {
    const pill = hoverPillRef.current
    hoverShownRef.current = false
    hoverVisibleRef.current = false
    const track = trackRef.current
    if (track) {
      track.querySelectorAll('[data-hover]').forEach((el) => el.removeAttribute('data-hover'))
    }
    if (!pill) return
    pill.style.opacity = '0'
  }

  const showHover = (tab: HTMLButtonElement) => {
    const track = trackRef.current
    const pill = hoverPillRef.current
    if (!track || !pill) return
    if (dragRef.current?.dragging) return
    if (tab.getAttribute('data-glide-tab') === selectedRef.current) {
      hideHover()
      return
    }
    track.querySelectorAll('[data-hover]').forEach((el) => {
      if (el !== tab) el.removeAttribute('data-hover')
    })
    tab.setAttribute('data-hover', '')
    const trackRect = track.getBoundingClientRect()
    const rect = tab.getBoundingClientRect()
    const x = rect.left - trackRect.left + track.scrollLeft - track.clientLeft
    const y = rect.top - trackRect.top + track.scrollTop - track.clientTop
    const slide = hoverShownRef.current && hoverVisibleRef.current
    pill.classList.toggle('is-instant', !slide)
    pill.classList.toggle('is-animated', slide)
    pill.style.transform = `translate(${x}px, ${y}px)`
    pill.style.width = `${rect.width}px`
    pill.style.height = `${rect.height}px`
    pill.style.opacity = '1'
    hoverShownRef.current = true
    hoverVisibleRef.current = true
  }

  const tabFromEvent = (target: EventTarget | null) => {
    const track = trackRef.current
    if (!track || !(target instanceof Element)) return null
    const el = target.closest<HTMLButtonElement>('[data-glide-tab]')
    if (!el || !track.contains(el)) return null
    return el
  }

  const reveal = (el: HTMLElement, smooth: boolean) => {
    const track = trackRef.current
    if (!track) return
    const margin = 24
    const left = el.offsetLeft
    const right = left + el.offsetWidth
    const viewLeft = track.scrollLeft
    const viewRight = viewLeft + track.clientWidth
    const behavior: ScrollBehavior = smooth && !prefersReducedMotion() ? 'smooth' : 'auto'
    if (left - margin < viewLeft) {
      track.scrollTo({ left: Math.max(0, left - margin), behavior })
    } else if (right + margin > viewRight) {
      track.scrollTo({ left: right + margin - track.clientWidth, behavior })
    }
  }

  const clearTargets = () => {
    const track = trackRef.current
    if (!track) return
    track.querySelectorAll('[data-target]').forEach((el) => el.removeAttribute('data-target'))
  }

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const ac = new AbortController()
    const { signal } = ac

    const tabAtPoint = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y)
      const tab = tabFromEvent(el)
      if (!tab) return null
      const key = tab.getAttribute('data-glide-tab')
      return key ? { key, tab } : null
    }

    const currentTab = () => tabEls.current.get(selectedRef.current) ?? null

    const movePillToPoint = (x: number, y: number) => {
      const target = tabAtPoint(x, y)
      clearTargets()
      if (target) {
        target.tab.setAttribute('data-target', '')
        setActivePosition(target.tab, 'drag')
      } else {
        const current = currentTab()
        if (current) setActivePosition(current, 'drag')
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return
      const tab = tabFromEvent(e.target)
      if (!tab) return
      dragRef.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, dragging: false }
    }

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current
      if (!drag || e.pointerId !== drag.pointerId) return
      if (!drag.dragging) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return
        drag.dragging = true
        track.dataset.dragging = 'true'
        hideHover()
        try {
          track.setPointerCapture(e.pointerId)
        } catch {
          // The pointer may already be released or captured elsewhere.
        }
        const current = currentTab()
        if (current) setActivePosition(current, 'drag')
      }
      movePillToPoint(e.clientX, e.clientY)
    }

    const endDrag = (e: PointerEvent, cancelled: boolean) => {
      const drag = dragRef.current
      if (!drag || e.pointerId !== drag.pointerId) return
      const moved = drag.dragging
      dragRef.current = null
      if (!moved) return
      delete track.dataset.dragging
      clearTargets()
      suppressClickRef.current = true
      setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
      const target = cancelled ? null : tabAtPoint(e.clientX, e.clientY)
      if (target && target.key !== selectedRef.current) {
        dispatchRef.current(target.key)
      } else {
        const current = tabEls.current.get(selectedRef.current)
        if (current) {
          setActivePosition(current, 'animate')
          reveal(current, true)
        }
      }
    }

    const onPointerUp = (e: PointerEvent) => endDrag(e, false)
    const onPointerCancel = (e: PointerEvent) => endDrag(e, true)

    track.addEventListener('pointerdown', onPointerDown, { signal })
    window.addEventListener('pointermove', onPointerMove, { signal })
    window.addEventListener('pointerup', onPointerUp, { signal })
    window.addEventListener('pointercancel', onPointerCancel, { signal })
    return () => ac.abort()
    // Listeners read fresh values from refs, so attach once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useIsomorphicLayoutEffect(() => {
    const el = tabEls.current.get(selected)
    const pill = activePillRef.current
    if (!el) {
      if (pill) pill.style.opacity = '0'
      trackRef.current?.removeAttribute('data-ready')
      placedRef.current = false
      return
    }
    hideHover()
    if (!placedRef.current) {
      placedRef.current = true
      setActivePosition(el, 'mount')
      reveal(el, false)
    } else {
      setActivePosition(el, 'animate')
      reveal(el, true)
      const track = trackRef.current
      if (track && !prefersReducedMotion()) {
        track.setAttribute('data-settling', '')
        if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current)
        settleTimerRef.current = window.setTimeout(() => {
          track.removeAttribute('data-settling')
          settleTimerRef.current = null
        }, 280)
      }
    }
    // Placement helpers only read refs and the selected tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, items])

  useEffect(() => {
    const track = trackRef.current
    if (!track || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      const el = tabEls.current.get(selectedRef.current)
      if (!el || !placedRef.current) return
      setActivePosition(el, 'instant')
      reveal(el, false)
      hideHover()
    })
    observer.observe(track)
    return () => observer.disconnect()
    // Placement helpers only read refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleClickCapture = (e: ReactMouseEvent<HTMLElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const handlePointerOver = (e: ReactPointerEvent<HTMLElement>) => {
    if (dragRef.current?.dragging) return
    const tab = tabFromEvent(e.target)
    if (tab) showHover(tab)
  }

  const handlePointerEnter = () => {
    pointerInsideRef.current = true
  }

  const handlePointerLeave = () => {
    pointerInsideRef.current = false
    hideHover()
  }

  const handleFocus = (e: ReactFocusEvent<HTMLElement>) => {
    const tab = tabFromEvent(e.target)
    if (tab) showHover(tab)
  }

  const handleBlur = (e: ReactFocusEvent<HTMLElement>) => {
    const track = trackRef.current
    if (!track) return
    const next = e.relatedTarget
    if (next instanceof Node && track.contains(next)) return
    if (pointerInsideRef.current) return
    hideHover()
  }

  return (
    <nav
      ref={trackRef}
      className="glide-tabs"
      aria-label={label}
      onClickCapture={handleClickCapture}
      onPointerOver={handlePointerOver}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <span ref={activePillRef} className="glide-pill glide-pill-active" aria-hidden="true" />
      <span ref={hoverPillRef} className="glide-pill glide-pill-hover" aria-hidden="true" />
      {items.map((item) => {
        const Icon = item.icon
        const active = item.key === selected
        return (
          <button
            key={item.key}
            type="button"
            className="glide-tab"
            data-glide-tab={item.key}
            data-selected={active ? 'true' : undefined}
            aria-current={active ? 'page' : undefined}
            ref={(el) => {
              if (el) tabEls.current.set(item.key, el)
              else tabEls.current.delete(item.key)
            }}
            onClick={() => dispatchRef.current(item.key)}
          >
            {Icon && <Icon size={16} aria-hidden="true" />}
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}
