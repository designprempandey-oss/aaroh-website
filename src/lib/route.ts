import * as React from 'react'
import { flushSync } from 'react-dom'

/* A tiny router: the home page and the case studies (/work/<slug>).
   Paths are relative to the app's base (Vercel: /, GitHub Pages: /aaroh-website/). */
/* each page opens at its top; the browser shouldn't restore an old position */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const read = () => window.location.pathname.slice(BASE.length).replace(/\/$/, '') || '/'

export function usePath() {
  const [path, setPath] = React.useState(read)
  React.useEffect(() => {
    const on = () => setPath(read())
    window.addEventListener('popstate', on); window.addEventListener('aaroh:nav', on)
    return () => { window.removeEventListener('popstate', on); window.removeEventListener('aaroh:nav', on) }
  }, [])
  return path
}

export const href = (path: string) => BASE + path

/** Go to a page now (inside a page turn, so React renders it before the picture is taken). */
export function go(path: string, hash = '') {
  window.history.pushState(null, '', href(path) + hash)
  flushSync(() => window.dispatchEvent(new Event('aaroh:nav')))
  const el = hash && document.getElementById(hash.slice(1))
  if (el) el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
}

/** Turn the page to another route with the warm ring, from where it was pressed. */
export async function navigate(path: string, at?: { x: number; y: number }, hash = '') {
  const { turnPage } = await import('@/sections/Closing')
  turnPage(at ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }, () => go(path, hash))
}
