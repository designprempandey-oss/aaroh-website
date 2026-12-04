import * as React from 'react'
import { motion, AnimatePresence, animate, useMotionValue, useMotionTemplate } from 'motion/react'
import { DistortionWave } from 'distortion-waves'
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
function QA({ q, a, i }: { q: string; a: string; i: number }) {
  const [open, setOpen] = React.useState(i === 0)
  return (
    <RevealItem>
      <div className={cn('rounded-[16px] border bg-card shadow-[var(--shadow)] transition-colors', open ? 'border-line-2' : 'border-line')}>
        <button type="button" aria-expanded={open} onClick={() => { setOpen((o) => !o); sfx(open ? 'tap' : 'pop') }} className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left" data-nosfx>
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
          {faq.items.map((f, i) => <QA key={f.q} q={f.q} a={f.a} i={i} />)}
        </Reveal>
      </div>
    </Rail>
  )
}

/* ==========================================================================
   Final CTA: the warm distortion wave opens from the button and carries
   the card into the live Cal booking calendar, in the page's theme.
   ========================================================================== */
const WARM = {
  colors: [[255, 86, 0], [255, 140, 50], [255, 190, 110], [230, 60, 0], [255, 120, 30], [255, 210, 150], [200, 50, 10]] as [number, number, number][],
  ahead: [255, 214, 150] as [number, number, number],
  behind: [190, 45, 0] as [number, number, number],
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
   rest are hatched and empty. Cards bob on their own; pick one up and
   drop it on any block: it snaps in, and swaps if the block is taken. */
const CTA_CARDS = [
  { icon: Video01Icon, tone: 'var(--blue)', title: '15-minute call', body: 'Your site, on screen. No slides.' },
  { icon: FileValidationIcon, tone: 'var(--green)', title: 'Proposal in 24h', body: 'Fixed scope, fixed price' },
  { icon: Calendar03Icon, tone: 'var(--violet)', title: 'Start this week', body: 'First direction in days' },
  { icon: Shield01Icon, tone: 'var(--red)', title: 'Week-one refund', body: 'Not right? Every dollar back' },
  { icon: FigmaIcon, tone: 'var(--orange)', title: 'Every file is yours', body: 'Figma, Framer, source' },
  { icon: UserIcon, tone: 'var(--blue)', title: 'Founder-led', body: 'You work with Prem, not a rep' },
]
const START = [0, 2, 3, 5, 7, 10] // which block each card starts in (3 x 4 grid)

function BoardCard({ c, i, rect, cell, onDrop, onLift, z }: { c: (typeof CTA_CARDS)[number]; i: number; rect: { x: number; y: number; w: number; h: number }; cell: number; onDrop: (i: number, px: number, py: number) => void; onLift: () => void; z: number }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const prev = React.useRef(rect)
  /* when the card moves to a new block, start from where it was and glide in */
  React.useLayoutEffect(() => {
    const dx = prev.current.x - rect.x, dy = prev.current.y - rect.y
    prev.current = rect
    if (dx || dy) { x.set(x.get() + dx); y.set(y.get() + dy) }
    animate(x, 0, { type: 'spring', stiffness: 320, damping: 26 }); animate(y, 0, { type: 'spring', stiffness: 320, damping: 26 })
  }, [rect.x, rect.y, cell]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.div drag dragMomentum={false} style={{ x, y, left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: z }}
      onDragStart={() => { onLift(); sfx('grab') }}
      onDragEnd={(_, info) => { onDrop(i, info.point.x, info.point.y); sfx('tap') }}
      whileDrag={{ scale: 1.06, rotate: i % 2 ? 2 : -2 }}
      initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', duration: 0.7, bounce: 0.25, delay: 0.1 + i * 0.07 }}
      className="absolute cursor-grab touch-none select-none active:cursor-grabbing">
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3.2 + (i % 3) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
        className="flex h-full flex-col rounded-[20px] border border-line bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/.04),0_16px_32px_-16px_rgb(0_0_0/.25)] transition-shadow hover:shadow-[0_1px_2px_rgb(0_0_0/.05),0_22px_40px_-16px_rgb(0_0_0/.3)] md:p-5">
        <span className="grid size-10 place-items-center rounded-[12px]" style={{ background: `color-mix(in oklab, ${c.tone} 14%, var(--card))`, color: c.tone }}><HugeiconsIcon icon={c.icon} size={19} strokeWidth={1.7} /></span>
        <span className="mt-auto">
          <span className="block text-[15px] font-semibold leading-tight tracking-[-0.02em] md:text-[16px]">{c.title}</span>
          <span className="mt-1 block text-[13px] leading-snug text-muted">{c.body}</span>
        </span>
      </motion.div>
    </motion.div>
  )
}

function CtaBoard() {
  const area = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState({ w: 640, h: 560 })
  const [cells, setCells] = React.useState(START)
  const [order, setOrder] = React.useState<number[]>(CTA_CARDS.map((_, i) => i))
  React.useLayoutEffect(() => {
    const el = area.current!; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect()
  }, [])
  const COLS = size.w < 520 ? 2 : 3, ROWS = size.w < 520 ? 6 : 4, GAP = 12
  const cw = (size.w - GAP * (COLS - 1)) / COLS, ch = (size.h - GAP * (ROWS - 1)) / ROWS
  const at = (k: number) => ({ x: (k % COLS) * (cw + GAP), y: Math.floor(k / COLS) * (ch + GAP), w: cw, h: ch })
  const total = COLS * ROWS
  const drop = (i: number, px: number, py: number) => {
    const r = area.current!.getBoundingClientRect()
    const col = Math.max(0, Math.min(COLS - 1, Math.floor((px - r.left) / (cw + GAP))))
    const row = Math.max(0, Math.min(ROWS - 1, Math.floor((py - r.top) / (ch + GAP))))
    const k = row * COLS + col
    setCells((cs) => { const n = [...cs]; const other = n.indexOf(k); if (other >= 0 && other !== i) n[other] = n[i]; n[i] = k; return n })
  }
  const used = new Set(cells.map((c) => c % total))
  return (
    <div ref={area} className="relative h-[860px] min-[520px]:h-[620px] md:h-[560px]">
      {Array.from({ length: total }, (_, k) => {
        const r = at(k)
        return (
          <span key={k} aria-hidden="true" className="absolute rounded-[20px] border border-line transition-opacity duration-300" style={{ left: r.x, top: r.y, width: r.w, height: r.h, opacity: used.has(k) ? 0.4 : 1, backgroundImage: 'repeating-linear-gradient(135deg, var(--line) 0 1px, transparent 1px 10px)' }} />
        )
      })}
      {CTA_CARDS.map((c, i) => (
        <BoardCard key={c.title} c={c} i={i} cell={cells[i] % total} rect={at(cells[i] % total)} onDrop={drop} onLift={() => setOrder((o) => [...o.filter((v) => v !== i), i])} z={1 + order.indexOf(i)} />
      ))}
    </div>
  )
}

export function FinalCta() {
  const { pageDark } = useTheme()
  const [revealed, setRevealed] = React.useState(false)
  const [plan, setPlan] = React.useState<string | undefined>()
  const btn = React.useRef<HTMLButtonElement>(null)
  const mounted = React.useRef<string | null>(null)
  const open = () => { sfx('whoosh'); setRevealed(true) }
  React.useEffect(() => {
    const on = (e: Event) => { setPlan((e as CustomEvent).detail?.plan); setTimeout(() => { sfx('whoosh'); setRevealed(true) }, 650) }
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

  const mx = useMotionValue(-999), my = useMotionValue(-999)
  const spot = useMotionTemplate`radial-gradient(180px circle at ${mx}px ${my}px, #000, transparent 70%)`
  const glow = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, color-mix(in oklab, var(--orange) 9%, transparent), transparent 70%)`
  const front = (
    <div onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top) }} onPointerLeave={() => { mx.set(-999); my.set(-999) }}
      className="relative grid min-h-[640px] items-center gap-10 overflow-hidden px-6 py-14 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-12 md:py-16" style={{ background: 'color-mix(in oklab, var(--orange) 3%, var(--paper-2))' }}>
      {/* the grid floor, and an orange glow that follows the pointer and lights it up */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)', backgroundSize: '48px 48px', opacity: 0.55 }} />
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(color-mix(in oklab, var(--orange) 55%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--orange) 55%, transparent) 1px, transparent 1px)', backgroundSize: '48px 48px', maskImage: spot, WebkitMaskImage: spot }} />
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: glow }} />
      <div className="relative z-[2] flex flex-col items-start">
        <span className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-paper px-3 text-[13px] text-ink-2 shadow-[var(--shadow)]"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-green opacity-60" /><span className="relative size-2 rounded-full bg-green" /></span>Taking 2 new projects this month</span>
        <h2 className="mt-6 max-w-[14ch] text-[clamp(34px,4.4vw,58px)] font-semibold leading-[1.02] tracking-[-0.05em]">
          {finalCta.title[0]} <span className="hl">{finalCta.title[1]}</span>
        </h2>
        <p className="mt-5 max-w-[42ch] text-[17px] leading-[1.6] text-muted">{finalCta.sub}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4"><AButton ref={btn} kind="orange" label="Book A Call" onClick={open} /><span className="text-[13.5px] text-muted">15 min · Google Meet · free</span></div>
      </div>
      <CtaBoard />
    </div>
  )
  const back = (
    <div className="relative flex min-h-[620px] flex-col bg-card">
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-7">
        <div>
          <p className="text-[17px] font-semibold tracking-[-0.02em]">{finalCta.revealTitle}</p>
          <p className="text-[13.5px] text-muted">15 minutes on Google Meet{plan ? ` · about ${plan}` : ''}</p>
        </div>
        <button type="button" onClick={() => setRevealed(false)} className="h-9 rounded-full bg-paper-2 px-4 text-[13.5px] font-medium text-ink-2 transition-colors hover:text-ink">Close</button>
      </div>
      <div id="my-cal-inline-15min" className="min-h-[560px] w-full flex-1 overflow-auto" />
    </div>
  )
  return (
    <Rail id="cta" inner="p-3 md:p-4">
      <DistortionWave revealed={revealed} source={btn} type="vertical" palette={WARM} reducedMotion="system" revealedContent={back} style={{ borderRadius: 24, overflow: 'hidden' }}>
        {front}
      </DistortionWave>
    </Rail>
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
          <span>Made with care in India</span>
        </div>
      </div>
    </footer>
  )
}

/** What's under the page: scroll past the footer and the site lifts off
 *  the orange studio floor, where the work keeps moving down the line. */
const UNDER = { '--hairline-plate': '#ff5600', '--hairline-hi': '#ffffff', '--hairline-edge': 'rgb(255 255 255 / .95)', '--hairline-mid': 'rgb(255 255 255 / .62)', '--hairline-lo': 'rgb(255 255 255 / .32)', '--accent': '#ffffff', '--hairline-stroke': '1' } as React.CSSProperties
export function Underlay() {
  return (
    <div aria-hidden="true" className="fixed inset-x-0 bottom-0 -z-10 flex h-[48vh] flex-col overflow-hidden bg-orange" style={UNDER}>
      <div className="wrap relative mx-auto flex w-full items-end justify-between gap-6 px-6 pt-[10vh] md:px-10">
        <p className="text-[clamp(22px,2.6vw,36px)] font-semibold leading-[1.05] tracking-[-0.045em] text-white">Meanwhile, the work <span className="font-serif italic">never stops moving.</span></p>
        <p className="hidden shrink-0 pb-1 text-[13px] text-white/75 md:block">Research → Strategy → Brand → Design → Build → Launch</p>
      </div>
      <div className="relative mt-auto overflow-hidden px-2 pb-3 md:px-6">
        <StudioScene className="mx-auto w-full min-w-[900px] max-w-[1800px]" />
      </div>
    </div>
  )
}
