import * as React from 'react'
import { flushSync } from 'react-dom'

/* A tiny router: home, /work and its case studies, /playground, /book and /system.
   Paths are relative to the app's base (Vercel: /, GitHub Pages: /aaroh-website/). */
/* a new page opens at its top; Back and Forward return to where you were on the page */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const read = () => window.location.pathname.slice(BASE.length).replace(/\/$/, '') || '/'

export const href = (path: string) => BASE + path

/* Where you left each page, kept with its place in the history: the section you were in
   and where its top sat on the screen. Sections change height between visits (they mount
   as you scroll), so a number of pixels alone would land somewhere else. */
type Mark = { y?: number; n?: number; d?: number } | null
const sections = () => document.querySelectorAll<HTMLElement>('#main section')
/** note where the reader is on this page, before leaving it */
export const remember = () => {
  let n = -1, d = 0
  sections().forEach((s, i) => { const t = s.getBoundingClientRect().top; if (t <= window.innerHeight * 0.4) { n = i; d = Math.round(t) } })
  window.history.replaceState({ ...(window.history.state as Mark), y: Math.round(window.scrollY), n, d }, '')
}
/* a reload, or Back from another site, returns to the same place too */
const kind = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type
const first = !window.location.hash && (kind === 'reload' || kind === 'back_forward') ? (window.history.state as Mark) : null
let back = first?.y ?? 0
/** the position a page is being returned to, while it is; home mounts all its sections when there is one */
export const returningTo = () => back
const settle = (m: Mark) => {
  const y = m?.y ?? 0; back = y
  if (!y) { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); return }
  const t0 = performance.now(), ends = ['wheel', 'touchstart', 'keydown', 'pointerdown']
  let still = 0, stop = false
  const halt = () => { stop = true }
  ends.forEach((e) => window.addEventListener(e, halt, { passive: true }))
  /* keep the section where it was until everything above it has stopped moving, or the reader takes over */
  const step = () => {
    const known = (m?.n ?? -1) >= 0, el = known ? sections()[m!.n!] : null, room = document.documentElement.scrollHeight - window.innerHeight
    const to = Math.max(0, Math.min(room, el ? window.scrollY + el.getBoundingClientRect().top - (m!.d ?? 0) : y))
    if (Math.abs(to - window.scrollY) > 1) { window.scrollTo({ top: to, behavior: 'instant' as ScrollBehavior }); still = 0 } else if (el || (!known && room >= y)) still++
    if (!stop && still < 30 && performance.now() - t0 < 2000) { requestAnimationFrame(step); return }
    back = 0; ends.forEach((e) => window.removeEventListener(e, halt))
  }
  step()
}

export function usePath() {
  const [path, setPath] = React.useState(read)
  React.useEffect(() => {
    const on = () => setPath(read())
    const pop = () => {
      const m = window.history.state as Mark
      if (read() === path) return
      back = m?.y ?? 0; flushSync(on); if (!window.location.hash || back) settle(m)
      document.getElementById('main')?.focus({ preventScroll: true })
    }
    window.addEventListener('popstate', pop); window.addEventListener('aaroh:nav', on)
    return () => { window.removeEventListener('popstate', pop); window.removeEventListener('aaroh:nav', on) }
  }, [path])
  React.useEffect(() => { if (first?.y) settle(first) }, [])
  /* note the position a moment after each scroll, so Back finds it whatever took you away */
  React.useEffect(() => {
    let t = 0
    const on = () => { clearTimeout(t); t = window.setTimeout(remember, 160) }
    window.addEventListener('scroll', on, { passive: true })
    return () => { clearTimeout(t); window.removeEventListener('scroll', on) }
  }, [])
  return path
}

/** Go to a page now (inside a page turn, so React renders it before the picture is taken). */
export function go(path: string, hash = '') {
  window.history.pushState(null, '', href(path) + hash)
  flushSync(() => window.dispatchEvent(new Event('aaroh:nav')))
  const el = hash && document.getElementById(hash.slice(1))
  if (el) el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  /* the reader's place moves to the new page too, not only the picture */
  document.getElementById('main')?.focus({ preventScroll: true })
}

/** Turn the page to another route with the warm ring, from where it was pressed.
 *  The ring waits for the page it is turning to. */
export async function navigate(path: string, at?: { x: number; y: number }, hash = '') {
  remember()
  const [{ turnPage }, { preload }] = await Promise.all([import('@/sections/Closing'), import('@/lib/pages')])
  turnPage(at ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }, () => go(path, hash), preload(path))
}
