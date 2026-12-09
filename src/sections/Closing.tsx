import * as React from 'react'
import { flushSync } from 'react-dom'
import { motion, AnimatePresence, animate, useMotionValue, useInView } from 'motion/react'
import { useTheme } from '@/lib/theme'
import { HugeiconsIcon } from '@hugeicons/react'
import { QuoteDownIcon, HelpCircleIcon, Video01Icon, FileValidationIcon, Calendar03Icon, Shield01Icon, FigmaIcon, UserIcon } from '@hugeicons/core-free-icons'
import { Query } from '@lucasmarkes/hairline/react'
import { StudioScene } from '@/components/figures'
import { testimonials, faq, finalCta, footer } from '@/content'
import { Rail, SectionHead, Reveal, RevealItem, AButton, TextLink, Logo, Arrow, asset, spring, CAL } from '@/components/primitives'
import { Ticker } from '@/components/Ticker'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* ---------------- Testimonials: two tickers ---------------- */
export function Testimonials() {
  return (
    <Rail id="testimonials" inner="py-16 md:py-24">
      <div className="px-5 md:px-10"><SectionHead label={testimonials.eyebrow} icon={<HugeiconsIcon icon={QuoteDownIcon} size={16} />} title={testimonials.title} /></div>
      <div className="mt-12 flex flex-col gap-3.5" style={{ maskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)' }}>
        {[false, true].map((rev) => (
          <Ticker key={String(rev)} velocity={rev ? 30 : 36} reverse={rev} hoverFactor={0.25} draggable gap={14}>
            {(rev ? [...testimonials.items].reverse() : testimonials.items).map((t) => (
              <figure key={t.name} className="flex w-[min(82vw,420px)] shrink-0 flex-col justify-between rounded-[20px] border border-line bg-card p-6">
                <div>
                  <img src={asset('svg/' + t.logo)} alt="" className="h-8 w-auto opacity-80 dark:invert-[.85]" draggable={false} />
                  <p className="mt-6 text-[19px] font-semibold leading-snug tracking-[-0.025em]">“{t.heading}”</p>
                  <blockquote className="mt-3 line-clamp-4 text-[14.5px] leading-[1.6] text-muted">{t.text}</blockquote>
                </div>
                <figcaption className="mt-8 flex items-center gap-3 border-t border-line pt-5">
                  <img src={asset('images/' + t.avatar)} alt="" className="size-10 rounded-full object-cover" draggable={false} />
                  <span className="text-[15px]"><span className="font-semibold">{t.name}</span> <span className="text-muted">· {t.role}</span></span>
                </figcaption>
              </figure>
            ))}
          </Ticker>
        ))}
      </div>
    </Rail>
  )
}

/* ---------------- FAQ (a hairline question mark follows the pointer) ---------------- */
function QA({ q, a, open, toggle }: { q: string; a: string; open: boolean; toggle: () => void }) {
  return (
    <RevealItem>
      <div className={cn('rounded-[16px] border bg-card shadow-[var(--shadow)] transition-colors', open ? 'border-line-2' : 'border-line')}>
        <button type="button" aria-expanded={open} onClick={() => { toggle(); sfx(open ? 'tap' : 'pop') }} className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left" data-nosfx>
          <span className="text-[17px] font-medium tracking-[-0.02em]">{q}</span>
          <span className="relative grid size-8 shrink-0 place-items-center rounded-full border border-line bg-paper">
            <span className="absolute h-[2px] w-3.5 rounded bg-ink" />
            <motion.span animate={{ rotate: open ? 0 : 90 }} transition={spring} className="absolute h-[2px] w-3.5 rounded bg-ink" />
          </span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', duration: 0.55, bounce: 0.05 }} className="overflow-hidden">
              <p className="max-w-[60ch] px-6 pb-6 text-[15.5px] leading-[1.65] text-muted">{a}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealItem>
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
        <Reveal className="flex flex-col gap-2.5" stagger={0.05}>
          {faq.items.map((f, i) => <QA key={f.q} q={f.q} a={f.a} open={open === i} toggle={() => setOpen((o) => (o === i ? null : i))} />)}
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
function loadCal(): CalFn {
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
const CTA_CARDS = [
  { icon: Video01Icon, tone: 'var(--blue)', title: '15-minute call', body: 'Your site, on screen. No slides.' },
  { icon: FileValidationIcon, tone: 'var(--green)', title: 'Proposal in 24h', body: 'Fixed scope, fixed price' },
  { icon: Calendar03Icon, tone: 'var(--violet)', title: 'Start this week', body: 'First direction in days' },
  { icon: Shield01Icon, tone: 'var(--red)', title: 'Week-one refund', body: 'Not right? Every dollar back' },
  { icon: FigmaIcon, tone: 'var(--orange)', title: 'Every file is yours', body: 'Figma, Framer, source' },
  { icon: UserIcon, tone: 'var(--blue)', title: 'Founder-led', body: 'You work with Prem, not a rep' },
]
const COLS = 3, ROWS = 4, GAP = 12
const START = [0, 2, 4, 6, 8, 10]
const glide = { type: 'spring' as const, stiffness: 170, damping: 24, mass: 0.9 }

function BoardCard({ c, i, rect, cell, onDrop, onLift, z }: { c: (typeof CTA_CARDS)[number]; i: number; rect: { x: number; y: number; w: number; h: number }; cell: number; onDrop: (i: number, px: number, py: number) => void; onLift: () => void; z: number }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const prev = React.useRef(rect)
  /* when the card moves to a new block, start from where it was and glide in */
  React.useLayoutEffect(() => {
    const dx = prev.current.x - rect.x, dy = prev.current.y - rect.y
    prev.current = rect
    if (dx || dy) { x.set(x.get() + dx); y.set(y.get() + dy) }
    animate(x, 0, glide); animate(y, 0, glide)
  }, [rect.x, rect.y, cell]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.div drag dragMomentum={false} style={{ x, y, left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: z }}
      onDragStart={() => { onLift(); sfx('grab') }}
      onDragEnd={(_, info) => {
        /* info.point is in page coordinates; the board is measured on screen */
        onDrop(i, info.point.x - window.scrollX, info.point.y - window.scrollY); sfx('tap')
        /* back into its block (or the new one: the layout effect takes over from here) */
        animate(x, 0, glide); animate(y, 0, glide)
      }}
      whileDrag={{ scale: 1.05, rotate: i % 2 ? 2 : -2 }}
      initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', duration: 0.7, bounce: 0.2, delay: 0.1 + i * 0.07 }}
      className="absolute cursor-grab touch-none select-none active:cursor-grabbing">
      <div className="flex h-full flex-col items-start rounded-[20px] border border-line bg-card p-5 shadow-[0_1px_2px_rgb(0_0_0/.04),0_16px_32px_-16px_rgb(0_0_0/.22)] transition-shadow duration-300 hover:shadow-[0_1px_2px_rgb(0_0_0/.05),0_22px_40px_-16px_rgb(0_0_0/.3)]">
        <span className="grid aspect-square size-10 shrink-0 place-items-center rounded-[10px]" style={{ background: `color-mix(in oklab, ${c.tone} 14%, var(--card))`, color: c.tone }}><HugeiconsIcon icon={c.icon} size={19} strokeWidth={1.7} /></span>
        <span className="mt-auto block">
          <span className="block text-[16px] font-semibold leading-tight tracking-[-0.02em]">{c.title}</span>
          <span className="mt-1 block text-[13px] leading-snug text-muted">{c.body}</span>
        </span>
      </div>
    </motion.div>
  )
}

function CtaBoard() {
  const area = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState({ w: 640, h: 560 })
  const [cells, setCells] = React.useState(START)
  const [order, setOrder] = React.useState<number[]>(CTA_CARDS.map((_, i) => i))
  const held = React.useRef(false)
  const inView = useInView(area, { margin: '-10%' })
  React.useLayoutEffect(() => {
    const el = area.current!; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect()
  }, [])
  /* wander: one card at a time steps into a free neighbouring block */
  React.useEffect(() => {
    if (!inView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      if (held.current) return
      setCells((cs) => {
        const taken = new Set(cs)
        const moves: [number, number][] = []
        cs.forEach((k, i) => {
          const col = k % COLS, row = Math.floor(k / COLS)
          for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const c2 = col + dc, r2 = row + dr
            if (c2 < 0 || c2 >= COLS || r2 < 0 || r2 >= ROWS) continue
            const n = r2 * COLS + c2
            if (!taken.has(n)) moves.push([i, n])
          }
        })
        if (!moves.length) return cs
        const [i, n] = moves[Math.floor(Math.random() * moves.length)]
        const next = [...cs]; next[i] = n; return next
      })
    }, 1900)
    return () => clearInterval(t)
  }, [inView])
  const cw = (size.w - GAP * (COLS - 1)) / COLS, ch = (size.h - GAP * (ROWS - 1)) / ROWS
  const at = (k: number) => ({ x: (k % COLS) * (cw + GAP), y: Math.floor(k / COLS) * (ch + GAP), w: cw, h: ch })
  const total = COLS * ROWS
  const drop = (i: number, px: number, py: number) => {
    held.current = false
    const r = area.current!.getBoundingClientRect()
    const col = Math.max(0, Math.min(COLS - 1, Math.floor((px - r.left) / (cw + GAP))))
    const row = Math.max(0, Math.min(ROWS - 1, Math.floor((py - r.top) / (ch + GAP))))
    const k = row * COLS + col
    setCells((cs) => { const n = [...cs]; const other = n.indexOf(k); if (other >= 0 && other !== i) n[other] = n[i]; n[i] = k; return n })
  }
  return (
    <div ref={area} data-dw-skip className="relative hidden h-[580px] md:block">
      {Array.from({ length: total }, (_, k) => {
        const r = at(k)
        return <span key={k} aria-hidden="true" className="absolute rounded-[20px] border border-line" style={{ left: r.x, top: r.y, width: r.w, height: r.h, backgroundImage: 'repeating-linear-gradient(135deg, var(--line) 0 1px, transparent 1px 10px)' }} />
      })}
      {CTA_CARDS.map((c, i) => (
        <BoardCard key={c.title} c={c} i={i} cell={cells[i]} rect={at(cells[i])} onDrop={drop} onLift={() => { held.current = true; setOrder((o) => [...o.filter((v) => v !== i), i]) }} z={1 + order.indexOf(i)} />
      ))}
    </div>
  )
}

/* A field of dots; the pointer paints through it like a dry brush: dots
   along the stroke swell and darken, then dry back to grey. Canvas, drawn
   only while there is wet paint. */
function BrushDots() {
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const cv = ref.current!, host = cv.parentElement!, ctx = cv.getContext('2d')!
    const S = 8, R = 30, O = 4, D = 0.55   // pitch, brush radius, offset, dot radius
    let W = 0, H = 0, cols = 0, rows = 0, ink = new Float32Array(0), raf = 0, last = 0, px = -1, py = -1, dpr = 1
    let base = '', wet = ''
    const colours = () => { const cs = getComputedStyle(host); base = cs.getPropertyValue('--line-2').trim() || '#d4d4d4'; wet = cs.getPropertyValue('--ink').trim() || '#171717' }
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight
      cv.width = W * dpr; cv.height = H * dpr; cols = Math.ceil(W / S) + 1; rows = Math.ceil(H / S) + 1; ink = new Float32Array(cols * rows); colours(); draw()
    }
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = base; ctx.beginPath()
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (ink[r * cols + c] < 0.04) { ctx.moveTo(c * S + O + D, r * S + O); ctx.arc(c * S + O, r * S + O, D, 0, 6.2832) }
      ctx.fill()
      ctx.fillStyle = wet
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const v = ink[r * cols + c]; if (v < 0.04) continue
        ctx.globalAlpha = 0.18 + v * 0.72; ctx.beginPath(); ctx.arc(c * S + O, r * S + O, D + v * 0.95, 0, 6.2832); ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    const stamp = (x: number, y: number) => {
      const c0 = Math.max(0, Math.floor((x - R) / S)), c1 = Math.min(cols - 1, Math.ceil((x + R) / S))
      const r0 = Math.max(0, Math.floor((y - R) / S)), r1 = Math.min(rows - 1, Math.ceil((y + R) / S))
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const d = Math.hypot(c * S + O - x, r * S + O - y); if (d > R) continue
        const i = r * cols + c, v = (1 - d / R) ** 1.6; ink[i] = Math.min(1, Math.max(ink[i], v) + v * 0.15)
      }
    }
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const k = Math.exp(-dt / 1.1); let any = false
      for (let i = 0; i < ink.length; i++) { const v = ink[i] * k; ink[i] = v < 0.02 ? 0 : v; if (v >= 0.02) any = true }
      draw(); raf = any ? requestAnimationFrame(loop) : 0
    }
    const move = (e: PointerEvent) => {
      const b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top
      if (px < 0) { px = x; py = y }
      const n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 5))
      for (let j = 1; j <= n; j++) stamp(px + ((x - px) * j) / n, py + ((y - py) * j) / n)
      px = x; py = y
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) }
    }
    const leave = () => { px = py = -1 }
    size()
    const ro = new ResizeObserver(size); ro.observe(host)
    const mo = new MutationObserver(() => { colours(); draw() }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave) }
  }, [])
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
}

export function FinalCta() {
  const { pageDark } = useTheme()
  const [revealed, setRevealed] = React.useState(false)
  const [plan, setPlan] = React.useState<string | undefined>()
  const btn = React.useRef<HTMLSpanElement>(null)
  /* warm the sweep's code and the calendar once the CTA is near, so the press turns at once */
  const near = useInView(btn, { once: true, margin: '600px 0px' })
  React.useEffect(() => { if (near) { import('@/components/liquid-glass/glass-sweep'); loadCal() } }, [near])
  const open = () => { sfx('whoosh'); turnPage(centre(btn.current), toCalendar(() => setRevealed(true)), Promise.resolve(loadCal())) }
  const close = (e: React.MouseEvent) => { sfx('whoosh'); turnPage(centre(e.currentTarget), () => { flushSync(() => { mounted.current = null; setRevealed(false) }); const el = document.getElementById('cta'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: 'instant' as ScrollBehavior }) }) }
  const mounted = React.useRef<string | null>(null)
  React.useEffect(() => {
    const on = (e: Event) => {
      setPlan((e as CustomEvent).detail?.plan)
      setTimeout(async () => {
        sfx('whoosh')
        turnPage({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, toCalendar(() => setRevealed(true)), Promise.resolve(loadCal()))
      }, 700)
    }
    window.addEventListener('aaroh:book', on); return () => window.removeEventListener('aaroh:book', on)
  }, [])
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
    <div className="relative grid items-center gap-10 overflow-hidden bg-paper-2 px-6 py-14 md:min-h-[660px] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-12 md:py-16">
      <BrushDots />
      <div className="relative z-[2] flex flex-col items-start">
        <span className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-paper px-3 text-[13px] text-ink-2 shadow-[var(--shadow)]"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-green opacity-60" /><span className="relative size-2 rounded-full bg-green" /></span>Taking 2 new projects this month</span>
        <h2 className="mt-6 max-w-[14ch] text-[clamp(34px,4.4vw,58px)] font-semibold leading-[1.02] tracking-[-0.05em]">
          {finalCta.title[0]} <span className="hl">{finalCta.title[1]}</span>
        </h2>
        <p className="mt-5 max-w-[42ch] text-[17px] leading-[1.6] text-muted">{finalCta.sub}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <span ref={btn} className="inline-flex"><AButton kind="orange" label="Book A Call" onClick={open} /></span>
          <span className="text-[13.5px] text-muted">15 min · Google Meet · free</span>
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

/* Aaroh means ascent: back to the top, the mark rises and leaves a trail. */
function BackToTop() {
  return (
    <button type="button" onClick={() => { sfx('whoosh'); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="group/up inline-flex h-9 items-center gap-2 rounded-full border border-line bg-card pl-2 pr-3.5 text-[13px] font-medium text-ink-2 transition-colors hover:text-ink">
      <span className="relative grid size-6 place-items-center overflow-hidden rounded-full bg-paper-2">
        <span className="absolute bottom-0 left-1/2 h-0 w-px -translate-x-1/2 bg-orange transition-[height] duration-500 group-hover/up:h-full" />
        <span className="relative transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/up:-translate-y-6"><Logo markOnly className="h-3 w-auto" /></span>
        <span className="absolute translate-y-6 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/up:translate-y-0"><Logo markOnly className="h-3 w-auto" /></span>
      </span>
      Back to top
    </button>
  )
}

/* ---------------- Footer: plain and quiet ---------------- */
export function Footer() {
  return (
    <footer className="relative px-4 md:px-10">
      <div className="rails wrap relative mx-auto border-t border-line px-5 pb-10 pt-14 md:px-10">
        <span className="dot -left-[5px] -top-[5px]" /><span className="dot -right-[5px] -top-[5px]" />
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <a href="#top" className="inline-block text-ink" aria-label="Aaroh home"><Logo className="h-7 w-auto" /></a>
            <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed text-muted">{footer.tagline}</p>
          </div>
          {footer.cols.map((c) => (
            <div key={c.title}>
              <span className="text-[13px] font-medium text-faint">{c.title}</span>
              <ul className="mt-4 flex flex-col gap-2.5">
                {c.links.map((l) => <li key={l.label}><a href={l.href} className="text-[15px] text-ink-2 transition-colors hover:text-ink">{l.label}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-line pt-6 text-[13.5px] text-muted md:flex-row">
          <span>{footer.copyright}</span>
          <span className="flex items-center justify-between gap-6 md:justify-end">Made with care in India<BackToTop /></span>
        </div>
      </div>
    </footer>
  )
}

/** Hairline cursors at work over the studio floor, Figma-style: each one
 *  drifts between spots, pauses, clicks, and carries its name tag. */
const CURSORS = [
  { n: 'Prem', path: [[10, 36], [17, 52], [6, 44], [12, 30], [10, 36]], d: 13 },
  { n: 'Senior Designer', path: [[33, 30], [39, 46], [45, 36], [30, 42], [33, 30]], d: 15 },
  { n: 'Brand Designer', path: [[58, 40], [64, 28], [70, 46], [55, 34], [58, 40]], d: 16 },
  { n: 'Senior Developer', path: [[82, 34], [89, 50], [93, 28], [77, 44], [82, 34]], d: 17 },
]
function WorkCursors() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {CURSORS.map((c, i) => (
        <motion.div key={c.n} className="absolute left-0 top-0" initial={false}
          animate={{ left: c.path.map((p) => `${p[0]}%`), top: c.path.map((p) => `${p[1]}%`) }}
          transition={{ duration: c.d, repeat: Infinity, ease: 'easeInOut', times: [0, 0.22, 0.5, 0.76, 1], delay: i * 1.3 }}>
          <motion.span className="absolute -left-2 -top-2 block size-4 rounded-full border border-white/80" animate={{ scale: [0, 0, 1.8, 0], opacity: [0, 0, 0.9, 0] }} transition={{ duration: c.d / 4, repeat: Infinity, times: [0, 0.6, 0.8, 1], delay: i * 1.3 }} />
          <svg width="16" height="18" viewBox="0 0 16 18" className="block -translate-x-[2px] -translate-y-[2px]"><path d="M2 2l11 6.2-4.8 1.3L6 14z" fill="rgb(255 255 255 / .18)" stroke="#fff" strokeWidth="1" strokeLinejoin="round" /></svg>
          <span className="ml-3 mt-0.5 block w-max rounded-full border border-white/85 px-2 py-[2px] text-[11px] font-medium leading-tight text-white">{c.n}</span>
        </motion.div>
      ))}
    </div>
  )
}

/** What's under the page: scroll past the footer and the site lifts off
 *  the orange studio floor, where the work keeps moving down the line. The
 *  scene is wider than any screen, so it runs off both edges; on phones the
 *  camera pans slowly along it instead. It's hidden until the footer has
 *  actually lifted off it, so it never flashes through while the page is
 *  loading or while the page leans in for the booking wave. */
const UNDER = { '--hairline-plate': '#ff5600', '--hairline-hi': '#ffffff', '--hairline-edge': 'rgb(255 255 255 / .95)', '--hairline-mid': 'rgb(255 255 255 / .62)', '--hairline-lo': 'rgb(255 255 255 / .32)', '--accent': '#ffffff', '--hairline-stroke': '1' } as React.CSSProperties
export function Underlay() {
  const [near, setNear] = React.useState(false)
  /* the scene mounts the first time the page gets close to the bottom, so the reveal itself never stutters */
  const [seen, setSeen] = React.useState(false)
  React.useEffect(() => {
    const on = () => { if (window.scrollY + window.innerHeight * 2.5 > document.documentElement.scrollHeight) setSeen(true) }
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on)
  }, [])
  React.useEffect(() => {
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const ft = document.querySelector('footer'); setNear(!!ft && ft.getBoundingClientRect().bottom < window.innerHeight - 1) }) }
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  return (
    <div aria-hidden="true" data-underlay className="fixed inset-x-0 bottom-0 -z-10 flex h-[48vh] flex-col overflow-hidden bg-orange" style={{ ...UNDER, visibility: near ? 'visible' : 'hidden' }}>
      <div className="wrap relative mx-auto flex w-full items-end justify-between gap-6 px-6 pt-[8vh] md:px-10">
        <p className="text-[clamp(24px,2.6vw,36px)] font-semibold leading-[1.05] tracking-[-0.045em] text-white">Meanwhile, the work <span className="font-serif italic">never stops moving.</span></p>
        <p className="hidden shrink-0 pb-1 text-[13px] text-white/75 md:block">Brief → Design → Build → Launch → Grow</p>
      </div>
      <div className="relative mt-auto h-[33vh] w-full overflow-hidden">
        {seen && (
          <motion.div className="absolute bottom-0 left-1/2 h-full -translate-x-1/2" style={{ aspectRatio: '6.2' }}
            animate={{ x: typeof window !== 'undefined' && window.innerWidth < 768 ? ['36%', '-36%'] : 0 }}
            transition={{ duration: 34, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}>
            <StudioScene className="h-full w-auto" />
            <WorkCursors />
          </motion.div>
        )}
      </div>
    </div>
  )
}
