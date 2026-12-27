import * as React from 'react'
import { MotionConfig } from 'motion/react'
import { PullCord } from 'pullcord'
import { TooltipProvider } from '@/components/fabricui/tooltip'
import { ThemeProvider, switchTheme, useTheme } from '@/lib/theme'
import { Nav } from '@/sections/Nav'
import { SectionNav } from '@/components/SectionNav'
import { Hero } from '@/sections/Hero'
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
import { Below, Footer, Underlay, CaseStudy, WorkPage, BookPage, Playground, SystemPage, LostPage, Jump, pageOf, preload } from '@/lib/pages'
import { caseSlug } from '@/cases'
const HOME_TITLE = document.title

function Shell() {
  const { dark, setDark } = useTheme()
  const path = usePath()
  /* on a phone the cord is over the page, so it winds itself up as soon as you read on */
  const [up, setUp] = React.useState(false)
  React.useEffect(() => { const on = () => setUp(window.scrollY > 72); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on) }, [])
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
  /* a page is fetched as soon as you reach for its link, so it is there by the time you press */
  React.useEffect(() => {
    const on = (e: Event) => { const h = (e.target as Element | null)?.closest?.('a')?.getAttribute('href') ?? '', base = routeHref(''); if (h.startsWith('/') && !h.startsWith('//')) preload((h.startsWith(base + '/') ? h.slice(base.length) : h).split('#')[0]) }
    document.addEventListener('pointerover', on, { passive: true }); document.addEventListener('focusin', on); document.addEventListener('touchstart', on, { passive: true })
    return () => { document.removeEventListener('pointerover', on); document.removeEventListener('focusin', on); document.removeEventListener('touchstart', on) }
  }, [])
  React.useEffect(() => installSound(), [])
  /* Cmd/Ctrl + K, or the button in the footer: jump anywhere */
  const [jump, setJump] = React.useState(false), shut = React.useCallback(() => setJump(false), [])
  React.useEffect(() => {
    const open = () => { Jump.preload().then(() => setJump(true)).catch(() => {}) }
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k' && !document.querySelector('[role=dialog]')) { e.preventDefault(); if (document.querySelector('dialog[open]')) setJump(false); else open() } }
    window.addEventListener('keydown', key); window.addEventListener('aaroh:jump', open)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('aaroh:jump', open) }
  }, [])
  /* The tab calls you back when you leave, and takes its own name again when you return. */
  React.useEffect(() => {
    const away = ['Come back, we were mid-sentence', 'Psst… your brand is waiting', 'Still here when you are']
    let n = 0, was = ''
    const on = () => { if (document.hidden) { was = document.title; document.title = away[n++ % away.length] } else if (was) { document.title = was; was = '' } }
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
      <PullCord className={up ? 'pullcord--sway pullcord--up' : 'pullcord--sway'} pulled={!dark} ariaLabel={dark ? 'Switch to light theme' : 'Switch to dark theme'} onPull={() => switchTheme(!dark, setDark)} />
      <Nav path={path} />
      {jump && <Jump onClose={shut} />}
      {page === 'home' && <SectionNav key="home" />}
      <div ref={sheet} data-sheet className="relative z-10 rounded-b-[28px] bg-paper shadow-[0_30px_60px_-20px_rgb(0_0_0/.35)] md:rounded-b-[40px]">
      {page !== 'home' ? <React.Suspense fallback={<div className="min-h-screen" />}>{page === 'case' ? <CaseStudy key={path} slug={caseSlug(path)!} /> : page === 'work' ? <WorkPage /> : page === 'book' ? <BookPage /> : page === 'system' ? <SystemPage /> : page === 'lost' ? <LostPage key={path} path={path} /> : <Playground />}</React.Suspense> : <>
      <main id="main" data-page="home" tabIndex={-1} className="overflow-x-clip outline-none">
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
