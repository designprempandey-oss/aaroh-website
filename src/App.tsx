import * as React from 'react'
import { flushSync } from 'react-dom'
import { MotionConfig } from 'motion/react'
import { PullCord } from 'pullcord'
import { TooltipProvider } from '@/components/fabricui/tooltip'
import { ThemeProvider, useTheme } from '@/lib/theme'
import { Nav } from '@/sections/Nav'
import { SectionNav } from '@/components/SectionNav'
import { Hero } from '@/sections/Hero'
/* the home page below the hero, the footer and the orange underlay load after the first paint */
const Below = React.lazy(() => import('@/sections/Below'))
const Footer = React.lazy(() => import('@/sections/Footer').then((m) => ({ default: m.Footer })))
const Underlay = React.lazy(() => import('@/sections/Closing').then((m) => ({ default: m.Underlay })))
/** true once the browser is idle after the first paint (at once if the address points at a section) */
function useLater() {
  const [ok, setOk] = React.useState(() => !!window.location.hash)
  React.useEffect(() => {
    if (ok) return
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void }
    let id = 0
    const raf = requestAnimationFrame(() => { id = w.requestIdleCallback ? w.requestIdleCallback(() => setOk(true), { timeout: 1500 }) : window.setTimeout(() => setOk(true), 200) })
    return () => { cancelAnimationFrame(raf); if (w.cancelIdleCallback) w.cancelIdleCallback(id); else clearTimeout(id) }
  }, [ok])
  return ok
}
import { installSound, sfx } from '@/lib/sfx'
import { useCalm } from '@/lib/calm'
import { usePath, navigate, href as routeHref } from '@/lib/route'
const CaseStudy = React.lazy(() => import('@/pages/CaseStudy').then((m) => ({ default: m.CaseStudy })))
const BookPage = React.lazy(() => import('@/pages/Book').then((m) => ({ default: m.BookPage })))
const Playground = React.lazy(() => import('@/pages/Playground').then((m) => ({ default: m.Playground })))
const SystemPage = React.lazy(() => import('@/pages/System').then((m) => ({ default: m.SystemPage })))
import { caseSlug, caseOf, spyOf } from '@/lib/cases'
type Page = 'home' | 'case' | 'book' | 'playground' | 'system'
const pageOf = (p: string): Page => (caseSlug(p) ? 'case' : p === '/system' ? 'system' : p.startsWith('/book') ? 'book' : (p.startsWith('/playground') || p.startsWith('/swipe-files')) ? 'playground' : 'home')
/* the scroll spy's sections on a case study */
const HOME_TITLE = document.title

/** The new theme opens as a circle from the pull cord (top right) and
 *  grows until it covers the page. Falls back to a plain swap. */
function switchTheme(next: boolean, setDark: (v: boolean) => void) {
  /* the cord is a switch, so Tonette plays on and off; the light itself passes as air */
  sfx('air', { transpose: next ? -3 : 3, gain: 0.8 })
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }
  const apply = () => { flushSync(() => setDark(next)); document.documentElement.dataset.theme = next ? 'dark' : 'light' }
  if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
  const knob = document.querySelector('.pullcord-knob')?.getBoundingClientRect()
  const x = knob ? knob.left + knob.width / 2 : window.innerWidth - 40
  const y = knob ? knob.top + knob.height / 2 : 60
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const root = document.documentElement
  root.classList.add('vt-theme')
  const vt = doc.startViewTransition(apply)
  vt.ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'cubic-bezier(.55,0,.2,1)', pseudoElement: '::view-transition-new(root)' })
  })
  vt.finished.finally(() => root.classList.remove('vt-theme'))
}

function Shell() {
  const { dark, setDark } = useTheme()
  const path = usePath()
  const page = pageOf(path)
  const later = useLater()
  React.useEffect(() => { if (page === 'home') document.title = HOME_TITLE }, [page])
  /* each page names its own address on aaroh.studio, so search engines and link previews use the real domain */
  React.useEffect(() => {
    const url = 'https://aaroh.studio' + (path.replace(/\/$/, '') || '/')
    document.querySelector('link[rel=canonical]')?.setAttribute('href', url)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url)
  }, [path])
  /* links between pages turn the page with the warm ring: /paths, and #sections of home from other pages */
  React.useEffect(() => {
    const on = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element).closest?.('a') as HTMLAnchorElement | null
      if (!a || a.target === '_blank') return
      const h = a.getAttribute('href') || ''
      const at = { x: e.clientX, y: e.clientY }
      if (h.startsWith('#')) {
        if (page === 'home' || h === '#') return
        e.preventDefault(); navigate('/', at, h === '#top' ? '' : h); return
      }
      const base = routeHref('')
      if (!h.startsWith('/') || h.startsWith('//')) return
      const p = h.startsWith(base + '/') ? h.slice(base.length) : h
      const [path, hash = ''] = p.split('#')
      e.preventDefault(); navigate(path || '/', at, hash ? '#' + hash : '')
    }
    document.addEventListener('click', on)
    return () => document.removeEventListener('click', on)
  }, [page])
  React.useEffect(() => installSound(), [])
  /* The tab calls you back when you leave. */
  React.useEffect(() => {
    const home = document.title
    const away = ['Come back, we were mid-sentence', 'Psst… your brand is waiting', 'Still here when you are']
    let n = 0
    const on = () => { document.title = document.hidden ? away[n++ % away.length] : home }
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  /* Scroll past the footer and the page lifts off the orange floor below. Let
     go part way and it settles back; pull it all the way and it stays up. */
  const sheet = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    let t = 0
    const on = () => {
      clearTimeout(t)
      t = window.setTimeout(() => {
        const el = sheet.current; if (!el) return
        const end = el.offsetTop + el.offsetHeight - window.innerHeight, max = document.documentElement.scrollHeight - window.innerHeight
        if (window.scrollY > end + 4 && window.scrollY < max - 12) {
          window.scrollTo({ top: end, behavior: 'smooth' })
          /* a small bounce as the page lands back on the floor */
          el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(8px)' }, { transform: 'translateY(-2px)' }, { transform: 'translateY(0)' }], { duration: 650, delay: 420, easing: 'ease-out' })
        }
      }, 260)
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); clearTimeout(t) }
  }, [])
  return (
    <TooltipProvider>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); e.stopPropagation(); document.getElementById('main')?.focus() }}>Skip to the content</a>
      {/* Pull-cord light switch (FeralUI): yank it to swap light/dark */}
      <PullCord className="pullcord--sway" pulled={!dark} ariaLabel={dark ? 'Switch to light theme' : 'Switch to dark theme'} onPull={() => switchTheme(!dark, setDark)} />
      <Nav />
      {page === 'home' && <SectionNav key="home" />}
      {page === 'case' && <SectionNav key={path} sections={spyOf(caseOf(caseSlug(path)!)!)} />}
      <div ref={sheet} data-sheet className="relative z-10 rounded-b-[28px] bg-paper shadow-[0_30px_60px_-20px_rgb(0_0_0/.35)] md:rounded-b-[40px]">
      {page !== 'home' ? <React.Suspense fallback={<div className="min-h-screen" />}>{page === 'case' ? <CaseStudy key={path} slug={caseSlug(path)!} /> : page === 'book' ? <BookPage /> : page === 'system' ? <SystemPage /> : <Playground />}</React.Suspense> : <>
      <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
        <Hero />
        {later ? <React.Suspense fallback={<div className="h-[200vh]" />}><Below /></React.Suspense> : <div className="h-[200vh]" />}
      </main>
      {later && <React.Suspense fallback={null}><Footer /></React.Suspense>}
      </>}
      </div>
      {later && <React.Suspense fallback={null}><Underlay /></React.Suspense>}
      <div aria-hidden="true" className="h-[48vh]" />
    </TooltipProvider>
  )
}

export default function App() {
  /* people who ask for less motion, in their system or with the switch in the footer, get fades instead of movement */
  return <MotionConfig reducedMotion={useCalm() ? 'always' : 'never'}><ThemeProvider><Shell /></ThemeProvider></MotionConfig>
}
