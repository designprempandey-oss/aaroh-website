import * as React from 'react'
import { flushSync } from 'react-dom'
import { motion, AnimatePresence, useInView } from 'motion/react'
import { useTheme } from '@/lib/theme'
import { HugeiconsIcon } from '@hugeicons/react'
import { QuoteDownIcon, HelpCircleIcon } from '@hugeicons/core-free-icons'
import { Query } from '@lucasmarkes/hairline/react'
import { testimonials, faq, finalCta } from '@/content'
import { Rail, SectionHead, Reveal, RevealItem, AButton, TextLink, Arrow, asset, spring, CAL } from '@/components/primitives'
import { StudioScene } from '@/components/StudioScene'
import { coverOf } from '@/cases'
import { href } from '@/lib/route'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { Mat } from '@/components/Mat'
import { CtaBoard } from '@/components/CtaBoard'
import { useMedia } from '@/lib/media'
import { accordion, iconOn, iconOff, iconSwap, PRESS, MORPH, FOLD, EASE_UI } from '@/lib/motion'

/* ---------------- Testimonials ----------------
   Three founders, once each, their words in full, and the work they are talking about. */
export function Testimonials() {
  return (
    <Rail id="testimonials" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label={testimonials.eyebrow} icon={<HugeiconsIcon icon={QuoteDownIcon} size={16} />} title={testimonials.title} />
      <Reveal className="mt-12 grid gap-3.5 lg:grid-cols-3">
        {testimonials.items.map((t) => (
          <RevealItem key={t.name} className="h-full">
            <figure className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-card">
              <blockquote className="flex-1 px-6 pt-6">
                <img src={asset('svg/' + t.logo)} alt="" className="h-8 w-auto opacity-80 dark:invert-[.85]" draggable={false} />
                <p className="t-heading mt-6 text-ink">“{t.heading}”</p>
                <p className="t-body mt-3 text-ink-2 [text-wrap:pretty]">{t.text}</p>
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 px-6 pb-5">
                <img src={asset('images/' + t.avatar)} alt="" className="size-10 rounded-full object-cover" draggable={false} />
                <span className="t-small"><span className="block font-semibold text-ink">{t.name}</span><span className="text-muted">{t.role}</span></span>
              </figcaption>
              <a href={href('/work/' + t.work)} className="press group/w flex items-center gap-4 border-t border-line p-3 pr-5 hover:bg-fill focus-visible:-outline-offset-2">
                <span className="aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-tag bg-paper-2"><img src={coverOf(t.work).thumb} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-cover object-top transition-transform duration-300 ease-[var(--ease-smooth-out)] group-hover/w:scale-[1.08]" /></span>
                <span className="t-small flex-1 text-ink">See the work<span className="sr-only"> for {t.role.replace('Founder, ', '')}</span></span>
                <Arrow className="text-muted transition-transform duration-200 ease-[var(--ease-ui)] group-hover/w:translate-x-1 group-hover/w:text-ink" />
              </a>
            </figure>
          </RevealItem>
        ))}
      </Reveal>
    </Rail>
  )
}

/* ---------------- FAQ (a hairline question mark follows the pointer) ----------------
   One grouped panel, like a DialKit folder: rows share a surface and a hairline
   between them; hover is a fill step; the plus folds into a minus and the
   answer opens on the same short spring. */
function QA({ q, a, open, toggle, first }: { q: string; a: string; open: boolean; toggle: () => void; first: boolean }) {
  const id = React.useId()
  return (
    <div className={cn('relative', !first && 'before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-line md:before:inset-x-6')}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle}
        className="group/q flex w-full items-center justify-between gap-6 px-5 py-[18px] text-left transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-fill md:px-6">
        <span className={cn('text-[16.5px] font-medium tracking-[-0.02em] transition-colors duration-150', open ? 'text-ink' : 'text-ink-2 group-hover/q:text-ink')}>{q}</span>
        <motion.span whileTap={{ scale: 0.9 }} transition={PRESS} className={cn('relative grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-150', open ? 'bg-fill-a text-ink' : 'bg-fill text-muted group-hover/q:text-ink')}>
          {/* plus to minus: the upright bar folds flat */}
          <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true" className="overflow-visible">
            <path d="M1.5 7h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <motion.path d="M7 1.5v11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" initial={false} animate={{ scaleY: open ? 0 : 1, rotate: open ? 90 : 0 }} transition={MORPH} style={{ originX: '50%', originY: '50%' }} />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={FOLD} className="overflow-hidden">
            <motion.p initial={{ opacity: 0, y: -4, filter: 'blur(2px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.25, ease: EASE_UI, delay: 0.05 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}
              className="max-w-[60ch] px-5 pb-5 text-[15px] leading-[1.65] text-muted md:px-6 md:pb-6">{a}</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Faq() {
  /* one answer open at a time: opening a question closes the last one */
  const [open, setOpen] = React.useState<number | null>(0)
  return (
    <Rail id="faq" inner="px-5 py-16 md:px-10 md:py-24">
      <div className="grid gap-12 md:grid-cols-[1fr_1.5fr]">
        <div className="md:sticky md:top-32 md:self-start">
          <SectionHead label="FAQ" icon={<HugeiconsIcon icon={HelpCircleIcon} size={16} />} title={faq.title} align="left">
            <RevealItem><TextLink href="#pricing">{faq.more}</TextLink></RevealItem>
          </SectionHead>
          <div className="mt-10 hidden max-w-[280px] md:block" style={{ ['--hairline-plate' as string]: 'var(--paper)' }}><Query intensity={0.9} aria-label="A question mark that turns toward you" /></div>
        </div>
        <Reveal>
          <RevealItem className="overflow-hidden rounded-[18px] border border-line bg-card">
            {faq.items.map((f, i) => <QA key={f.q} q={f.q} a={f.a} first={i === 0} open={open === i} toggle={() => setOpen((o) => (o === i ? null : i))} />)}
          </RevealItem>
        </Reveal>
      </div>
    </Rail>
  )
}

/* ==========================================================================
   Final CTA: Book a call is a liquid-glass action button. Press it and the
   arrow droplet melts into the button while the page leans in toward it
   (the calendar script loads meanwhile); then a warm orange wave opens as a
   ring from the button and the live Cal calendar is behind it. The glass
   kit is heavy, so it loads only when the CTA is near.
   ========================================================================== */
/* the wave, from the back of its wake to its front: deep, vivid, light, pale */
export const WARM_WAVE = ['#b83200', '#ff5600', '#ff9a4d', '#ffe3c7']
/* a quick turn: no waiting, the ring opens as soon as you press */
export const QUICK = { gather: 90, snap: 200, beat: 0, release: 420, letGo: 120, wave: { anticipation: 0.1, travel: 1.05, linger: -0.3, rimFade: 1.1, hairlineLinger: 0.2, hairlineFade: 1.1, particleLife: 1 } }
const centre = (el: Element | null) => { const r = el?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 2 } }
/* turn the page (warm ring from the point), or just change it where the sweep can't play */
export async function turnPage(at: { x: number; y: number }, change: () => void, work: Promise<unknown> = Promise.resolve()) {
  /* the warm wave passes with a whoosh, and the new page lands softly as it swaps in */
  sfx('page-turn')
  const swap = change; change = () => { swap(); sfx('page-lands') }
  try {
    const { sweepPage } = await import('@/components/liquid-glass/glass-sweep')
    if (sweepPage({ at, from: 'center', colors: WARM_WAVE, tune: QUICK, work, change })) return
  } catch { /* fall through */ }
  change()
}
/* the page turns to the calendar, which is brought to the top of the screen (under the nav) */
const toCalendar = (show: () => void) => () => {
  flushSync(show)
  const el = document.getElementById('cta'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: 'instant' as ScrollBehavior })
}
type CalFn = ((...a: unknown[]) => void) & { ns: Record<string, (...a: unknown[]) => void>; loaded?: boolean; q?: unknown[]; config?: Record<string, unknown> }
export function loadCal(): CalFn {
  const w = window as unknown as { Cal?: CalFn }
  if (!w.Cal) {
    /* Cal.com's embed loader, as given in their snippet */
    ;(function (C: Window & { Cal?: CalFn }, A: string, L: string) {
      const p = (a: { q: unknown[] }, ar: unknown) => { a.q.push(ar) }
      const d = C.document
      C.Cal = C.Cal || (function (this: unknown, ...ar: unknown[]) {
        const cal = C.Cal as CalFn
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; const s = d.createElement('script'); s.src = A; d.head.appendChild(s); cal.loaded = true }
        if (ar[0] === L) {
          const api = function (...a: unknown[]) { p(api as unknown as { q: unknown[] }, a) } as unknown as { q: unknown[] } & ((...a: unknown[]) => void)
          const namespace = ar[1]; api.q = api.q || []
          if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace] as unknown as { q: unknown[] }, ar); p(cal as unknown as { q: unknown[] }, ['initNamespace', namespace]) } else p(cal as unknown as { q: unknown[] }, ar)
          return
        }
        p(cal as unknown as { q: unknown[] }, ar)
      } as CalFn)
    })(window as Window & { Cal?: CalFn }, 'https://app.cal.com/embed/embed.js', 'init')
    w.Cal!('init', '15min', { origin: 'https://app.cal.com' })
    w.Cal!.config = w.Cal!.config || {}
    w.Cal!.config.forwardQueryParams = true
  }
  return w.Cal!
}

/* A board of equal blocks (Almanac-style). Some blocks hold a card, the
   rest are hatched and empty. Every couple of seconds one card slides one
   block up, down, left or right into a free block, so they wander without
   ever overlapping. Pick one up and drop it on any block: it snaps in, and
   swaps if the block is taken. */
export function FinalCta() {
  const { pageDark } = useTheme(), wide = useMedia('(min-width: 768px)')
  const [revealed, setRevealed] = React.useState(false)
  const [plan, setPlan] = React.useState<string | undefined>()
  const btn = React.useRef<HTMLSpanElement>(null)
  const copy = React.useRef<HTMLDivElement>(null)
  /* warm the sweep's code and the calendar once the CTA is near, so the press turns at once */
  const near = useInView(btn, { once: true, margin: '600px 0px' })
  React.useEffect(() => { if (near) { import('@/components/liquid-glass/glass-sweep'); loadCal() } }, [near])
  const open = () => { turnPage(centre(btn.current), toCalendar(() => setRevealed(true)), Promise.resolve(loadCal())) }
  const close = (e: React.MouseEvent) => { turnPage(centre(e.currentTarget), () => { flushSync(() => { mounted.current = null; setRevealed(false) }); const el = document.getElementById('cta'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: 'instant' as ScrollBehavior }) }) }
  const mounted = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (!revealed) return
    const theme = pageDark ? 'dark' : 'light'
    if (mounted.current === theme) return
    const el = document.getElementById('my-cal-inline-15min'); if (!el) return
    el.innerHTML = ''; mounted.current = theme
    const Cal = loadCal()
    Cal.ns['15min']('inline', { elementOrSelector: '#my-cal-inline-15min', config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme }, calLink: 'prempandey/15min' })
    Cal.ns['15min']('ui', { hideEventTypeDetails: false, layout: 'month_view', theme, cssVarsPerTheme: { light: { 'cal-brand': '#171717' }, dark: { 'cal-brand': '#fafafa' } } })
  }, [revealed, pageDark])

  const front = (
    <div className="relative isolate grid items-center gap-10 overflow-hidden px-6 py-14 md:min-h-[660px] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-14 md:py-16">
      {/* the whole CTA sits on the orange cutting mat: a quiet grid, re-ruled to the screen, with a clear space cut around the copy and slow drifting shadows */}
      <Mat tone="orange" flat drift rulers={wide} strength={0.45} arcs="tr" unit={16} clearOf={copy} className="absolute inset-0 -z-10" />
      <div ref={copy} className="relative z-[2] flex flex-col items-start">
        <span className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-paper px-3 text-[13px] text-ink-2 shadow-[var(--shadow)]"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-green opacity-60" /><span className="relative size-2 rounded-full bg-green" /></span>Taking 2 new projects this month</span>
        <h2 className="mt-6 max-w-[14ch] text-[clamp(34px,4.4vw,58px)] font-semibold leading-[1.02] tracking-[-0.05em] text-balance text-white">
          {finalCta.title[0]} <span className="hl !text-white">{finalCta.title[1]}</span>
        </h2>
        <p className="mt-5 max-w-[42ch] text-[17px] leading-[1.6] text-white/85">{finalCta.sub}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <span ref={btn} className="inline-flex"><AButton kind="call-big" label="Book A Call" onClick={open} /></span>
          <span className="text-[13.5px] text-white/80">15 min · Google Meet · free</span>
        </div>
      </div>
      <CtaBoard />
    </div>
  )
  const back = (
    <div className="relative flex min-h-[620px] flex-col bg-card">
      <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-5 md:px-7">
        <div>
          <p className="text-[17px] font-semibold tracking-[-0.02em]">{finalCta.revealTitle}</p>
          <p className="text-[13.5px] text-muted">15 minutes on Google Meet{plan ? ` · about ${plan}` : ''}</p>
        </div>
        <button type="button" onClick={close} className="h-9 rounded-full bg-paper-2 px-4 text-[13.5px] font-medium text-ink-2 transition-colors hover:text-ink">Close</button>
      </div>
      <div id="my-cal-inline-15min" className="min-h-[560px] w-full flex-1 overflow-auto" />
    </div>
  )
  return (
    <Rail id="cta" lazy={false} inner="p-3 md:p-4">
      <div className="overflow-hidden rounded-[24px]"><div className={revealed ? 'hidden' : undefined}>{front}</div>{revealed && back}</div>
    </Rail>
  )
}

/** What's under the page: scroll past the footer and the site lifts off the
 *  orange studio floor, where the work keeps moving down the line. Pull it all
 *  the way and it stays up, so you can play with it. The scene is wider than any
 *  screen and runs off both edges; on phones the camera pans along it. It stays
 *  hidden until the footer has lifted off it, so it never flashes through. */
const UNDER = { '--hairline-plate': '#ff5600', '--hairline-hi': '#ffffff', '--hairline-edge': '#ffffff', '--hairline-mid': 'rgb(255 255 255 / .66)', '--hairline-lo': 'rgb(255 255 255 / .36)', '--accent': '#ffffff', '--hairline-stroke': '1' } as React.CSSProperties
export function Underlay() {
  const [near, setNear] = React.useState(false)
  /* the scene mounts the first time the page gets close to the bottom, so the reveal itself never stutters */
  const [seen, setSeen] = React.useState(false)
  const phone = typeof window !== 'undefined' && window.innerWidth < 768
  React.useEffect(() => {
    let raf = 0
    const read = () => {
      if (window.scrollY + window.innerHeight * 2.5 > document.documentElement.scrollHeight) setSeen(true)
      const page = document.querySelector('[data-sheet]'); setNear(!!page && page.getBoundingClientRect().bottom < window.innerHeight - 1)
    }
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(read) }
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  return (
    <div aria-hidden="true" data-underlay data-dw-skip className="fixed inset-x-0 bottom-0 z-0 h-[56vh] select-none overflow-hidden bg-orange" style={{ ...UNDER, visibility: near ? 'visible' : 'hidden' }}>
      <div className="absolute inset-x-0 bottom-0 h-[37vh]">
        {seen && (
          <motion.div className="absolute inset-0 flex justify-center" animate={phone ? { x: ['105%', '-105%'] } : { x: 0 }} transition={{ duration: 46, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}>
            <StudioScene live={near} className="h-full w-auto min-w-full shrink-0" />
          </motion.div>
        )}
      </div>
      <p className="wrap pointer-events-none relative mx-auto px-6 pt-[12vh] text-[clamp(22px,2.4vw,34px)] font-semibold leading-[1.08] tracking-[-0.04em] text-white md:px-10">Meanwhile, the work <span className="font-serif italic">never stops moving.</span></p>
    </div>
  )
}
