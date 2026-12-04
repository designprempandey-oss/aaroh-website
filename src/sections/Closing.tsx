import * as React from 'react'
import { motion, AnimatePresence, useScroll, useTransform, type MotionValue } from 'motion/react'
import { DistortionWave } from 'distortion-waves'
import { useTheme } from '@/lib/theme'
import { HugeiconsIcon } from '@hugeicons/react'
import { QuoteDownIcon, HelpCircleIcon, Video01Icon, FileValidationIcon, Calendar03Icon, Shield01Icon, FigmaIcon } from '@hugeicons/core-free-icons'
import { Query } from '@lucasmarkes/hairline/react'
import { StudioLine } from '@/components/StudioLine'
import { testimonials, faq, finalCta, footer } from '@/content'
import { Rail, SectionHead, Reveal, RevealItem, AButton, TextLink, Logo, Arrow, asset, spring, CAL } from '@/components/primitives'
import { Ticker } from '@/components/Ticker'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* ---------------- Testimonials: three layouts to choose from ---------------- */
type T = (typeof testimonials.items)[number]
const LAYOUTS = [['tickers', 'Tickers'], ['bento', 'Bento'], ['stack', 'Stack']] as const
type Layout = (typeof LAYOUTS)[number][0]

function Person({ t, size = 40 }: { t: T; size?: number }) {
  return (
    <figcaption className="flex items-center gap-3">
      <img src={asset('images/' + t.avatar)} alt="" className="rounded-full object-cover" style={{ width: size, height: size }} draggable={false} />
      <span className="text-[15px] leading-tight"><span className="block font-semibold">{t.name}</span><span className="text-[13.5px] text-muted">{t.role}</span></span>
    </figcaption>
  )
}
const Stars = () => <span className="flex gap-[3px]" aria-label="Rated 5 out of 5">{[0, 1, 2, 3, 4].map((s) => <svg key={s} viewBox="0 0 12 12" width="13" height="13"><path d="M6 .8l1.5 3.2 3.5.4-2.6 2.4.7 3.5L6 8.6 2.9 10.3l.7-3.5L1 4.4l3.5-.4z" fill="var(--amber)" /></svg>)}</span>

function Tickers() {
  return (
    <div className="flex flex-col gap-3.5" style={{ maskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)' }}>
      {[false, true].map((rev) => (
        <Ticker key={String(rev)} velocity={rev ? 30 : 36} reverse={rev} hoverFactor={0.25} draggable gap={14}>
          {(rev ? [...testimonials.items].reverse() : testimonials.items).map((t) => (
            <figure key={t.name} className="flex w-[min(82vw,420px)] shrink-0 flex-col justify-between rounded-[20px] border border-line bg-card p-6">
              <div>
                <img src={asset('svg/' + t.logo)} alt="" className="h-8 w-auto opacity-80 dark:invert-[.85]" draggable={false} />
                <p className="mt-6 text-[19px] font-semibold leading-snug tracking-[-0.025em]">“{t.heading}”</p>
                <blockquote className="mt-3 line-clamp-4 text-[14.5px] leading-[1.6] text-muted">{t.text}</blockquote>
              </div>
              <div className="mt-8 border-t border-line pt-5"><Person t={t} /></div>
            </figure>
          ))}
        </Ticker>
      ))}
    </div>
  )
}

/** Bento: one big quote, two smaller ones, and the numbers between them. */
function Bento() {
  const [a, b, c] = testimonials.items
  const card = 'relative overflow-hidden rounded-[22px] border border-line bg-card p-6 md:p-7'
  return (
    <Reveal className="grid gap-3 px-5 md:grid-cols-6 md:px-10" stagger={0.07}>
      <RevealItem className={cn(card, 'flex flex-col justify-between md:col-span-4 md:row-span-2')}>
        <div>
          <div className="flex items-center justify-between"><img src={asset('svg/' + a.logo)} alt="" className="h-8 w-auto opacity-80 dark:invert-[.85]" /><Stars /></div>
          <p className="mt-8 max-w-[24ch] text-[clamp(24px,2.6vw,34px)] font-semibold leading-[1.12] tracking-[-0.04em]">“{a.heading}”</p>
          <blockquote className="mt-4 max-w-[60ch] text-[16px] leading-[1.65] text-muted">{a.text}</blockquote>
        </div>
        <div className="mt-8"><Person t={a} size={46} /></div>
        <HugeiconsIcon icon={QuoteDownIcon} size={140} strokeWidth={0.6} className="pointer-events-none absolute -bottom-6 -right-4 text-line" />
      </RevealItem>
      <RevealItem className={cn(card, 'flex flex-col justify-between md:col-span-2')}>
        <span className="text-[13px] text-muted">Average rating</span>
        <div><p className="text-[56px] font-semibold leading-none tracking-[-0.06em]">5.0<span className="text-[22px] text-muted">/5</span></p><div className="mt-3"><Stars /></div></div>
        <div className="mt-6 flex -space-x-2">{testimonials.items.map((t) => <img key={t.name} src={asset('images/' + t.avatar)} alt="" className="size-9 rounded-full border-2 border-card object-cover" />)}</div>
      </RevealItem>
      <RevealItem className={cn(card, 'flex flex-col justify-between md:col-span-2')}>
        <span className="text-[13px] text-muted">Would hire us again</span>
        <p className="mt-3 text-[56px] font-semibold leading-none tracking-[-0.06em]">100<span className="text-[22px] text-muted">%</span></p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-paper-2"><motion.i initial={{ width: 0 }} whileInView={{ width: '100%' }} viewport={{ once: true }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} className="block h-full rounded-full bg-green" /></div>
      </RevealItem>
      {[b, c].map((t) => (
        <RevealItem key={t.name} className={cn(card, 'flex flex-col justify-between md:col-span-3')}>
          <div>
            <img src={asset('svg/' + t.logo)} alt="" className="h-7 w-auto opacity-80 dark:invert-[.85]" />
            <p className="mt-6 text-[20px] font-semibold leading-snug tracking-[-0.03em]">“{t.heading}”</p>
            <blockquote className="mt-3 text-[15px] leading-[1.6] text-muted">{t.text}</blockquote>
          </div>
          <div className="mt-7"><Person t={t} /></div>
        </RevealItem>
      ))}
    </Reveal>
  )
}

/** Stack: each quote pins to the screen and the next one slides over it;
 *  the ones underneath shrink back like a deck. */
function StackCard({ t, i, n, progress }: { t: T; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - i - 1) * 0.05])
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / n)], [0, i === n - 1 ? 0 : 0.1])
  const tones = ['var(--blue)', 'var(--green)', 'var(--violet)']
  return (
    <div className="sticky top-[110px] flex h-[min(78vh,560px)] items-start justify-center" style={{ paddingTop: i * 22 }}>
      <motion.figure style={{ scale, transformOrigin: '50% 0' }} className="relative grid w-full max-w-[980px] overflow-hidden rounded-[26px] border border-line bg-card shadow-[var(--shadow-lg)] md:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col justify-between p-7 md:p-10">
          <div>
            <div className="flex items-center justify-between"><img src={asset('svg/' + t.logo)} alt="" className="h-8 w-auto opacity-80 dark:invert-[.85]" /><span className="text-[13px] tabular-nums text-muted">0{i + 1} / 0{n}</span></div>
            <p className="mt-8 text-[clamp(22px,2.4vw,32px)] font-semibold leading-[1.15] tracking-[-0.04em]">“{t.heading}”</p>
            <blockquote className="mt-4 text-[15.5px] leading-[1.65] text-muted">{t.text}</blockquote>
          </div>
          <div className="mt-8"><Person t={t} size={44} /></div>
        </div>
        <div className="relative hidden items-center justify-center md:flex" style={{ background: `color-mix(in oklab, ${tones[i % 3]} 12%, var(--card))` }}>
          <img src={asset('images/' + t.avatar)} alt="" className="size-40 rounded-full object-cover shadow-[var(--shadow-lg)]" />
          <span className="absolute bottom-6 left-6 rounded-full bg-card px-3 py-1.5 text-[13px] font-medium shadow-[var(--shadow)]"><Stars /></span>
        </div>
        <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
      </motion.figure>
    </div>
  )
}
function Stack() {
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 110px', 'end end'] })
  const items = testimonials.items
  return (
    <div ref={ref} className="relative px-5 md:px-10" style={{ height: `${items.length * 70}vh` }}>
      {items.map((t, i) => <StackCard key={t.name} t={t} i={i} n={items.length} progress={scrollYProgress} />)}
    </div>
  )
}

export function Testimonials() {
  const [layout, setLayout] = React.useState<Layout>(() => {
    try { return (localStorage.getItem('aaroh-quotes') as Layout) || 'tickers' } catch { return 'tickers' }
  })
  const pick = (l: Layout) => { setLayout(l); try { localStorage.setItem('aaroh-quotes', l) } catch { /* ignore */ } }
  return (
    <Rail id="testimonials" inner="py-16 md:py-24">
      <div className="px-5 md:px-10"><SectionHead label={testimonials.eyebrow} icon={<HugeiconsIcon icon={QuoteDownIcon} size={16} />} title={testimonials.title} /></div>
      {/* layout switcher, to compare the three versions */}
      <div className="mt-8 flex justify-center">
        <div role="tablist" aria-label="Testimonial layout" className="flex gap-1 rounded-full border border-line bg-card p-1">
          {LAYOUTS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={layout === id} onClick={() => pick(id)} className={cn('relative h-8 rounded-full px-4 text-[13.5px] font-medium transition-colors', layout === id ? 'text-paper' : 'text-muted hover:text-ink')}>
              {layout === id && <motion.span layoutId="quotes-pill" transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }} className="absolute inset-0 rounded-full bg-ink" />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={layout} className="mt-10" initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }} transition={{ duration: 0.4 }}>
          {layout === 'tickers' ? <Tickers /> : layout === 'bento' ? <Bento /> : <Stack />}
        </motion.div>
      </AnimatePresence>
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

/* A small board of what happens when you book. The cards drift on their
   own and can be picked up and moved around the grid. */
const CTA_CARDS = [
  { icon: Video01Icon, tone: 'var(--blue)', title: '15-minute call', body: 'Your site, on screen. No slides.', x: 4, y: 6, w: 230, r: -3 },
  { icon: FileValidationIcon, tone: 'var(--green)', title: 'Proposal in 24h', body: 'Fixed scope, fixed price', x: 56, y: 2, w: 210, r: 2.5 },
  { icon: Calendar03Icon, tone: 'var(--violet)', title: 'Start this week', body: 'First direction in days', x: 36, y: 38, w: 250, r: -1, cal: true },
  { icon: Shield01Icon, tone: 'var(--red)', title: 'Week-one refund', body: 'Not right? Every dollar back', x: 2, y: 66, w: 220, r: 2 },
  { icon: FigmaIcon, tone: 'var(--orange)', title: 'Every file is yours', body: 'Figma, Framer, source', x: 62, y: 72, w: 210, r: -2.5 },
]
function MiniCal() {
  const on = [3, 4, 8, 10, 11]
  return (
    <div className="mt-4 grid grid-cols-7 gap-1">
      {Array.from({ length: 14 }, (_, d) => (
        <span key={d} className={cn('grid aspect-square place-items-center rounded-[6px] text-[10.5px] tabular-nums', d === 8 ? 'bg-violet font-semibold text-white' : on.includes(d) ? 'bg-paper-2 text-ink' : 'text-faint')}>{d + 7}</span>
      ))}
    </div>
  )
}
function CtaBoard() {
  const area = React.useRef<HTMLDivElement>(null)
  const [top, setTop] = React.useState(-1)
  return (
    <div ref={area} className="relative h-[460px] md:h-[540px]">
      {/* the grid it all sits on */}
      <div aria-hidden="true" className="absolute -inset-x-6 -inset-y-10 md:-inset-x-4" style={{ backgroundImage: 'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)', backgroundSize: '44px 44px', backgroundPosition: 'center', maskImage: 'radial-gradient(closest-side, #000 55%, transparent)', WebkitMaskImage: 'radial-gradient(closest-side, #000 55%, transparent)' }} />
      {[['left-[6%] top-[22%]', 'h-[120px] w-[150px]'], ['right-[4%] top-[34%]', 'h-[110px] w-[140px]'], ['left-[30%] bottom-[2%]', 'h-[96px] w-[130px]']].map(([pos, size]) => (
        <span key={pos} aria-hidden="true" className={cn('absolute rounded-[18px] border border-dashed border-line-2', pos, size)} style={{ backgroundImage: 'repeating-linear-gradient(135deg, var(--line) 0 1px, transparent 1px 9px)' }} />
      ))}
      {['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'].map((p) => <span key={p} aria-hidden="true" className={cn('absolute text-[18px] font-light leading-none text-faint', p)}>+</span>)}
      {CTA_CARDS.map((c, i) => (
        <motion.div key={c.title} drag dragConstraints={area} dragElastic={0.12} dragMomentum dragTransition={{ bounceStiffness: 300, bounceDamping: 22 }}
          onPointerDown={() => { setTop(i); sfx('grab') }} onDragEnd={() => sfx('tap')}
          whileDrag={{ scale: 1.05, rotate: 0, boxShadow: '0 30px 60px -20px rgb(0 0 0 / .35)' }}
          initial={{ opacity: 0, y: 30, rotate: c.r }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: 'spring', duration: 0.9, bounce: 0.25, delay: 0.1 + i * 0.08 }}
          className="absolute cursor-grab touch-none select-none active:cursor-grabbing" style={{ left: `${c.x}%`, top: `${c.y}%`, width: `min(${c.w}px, 50vw)`, zIndex: top === i ? 5 : 1, rotate: c.r }}>
          <motion.div animate={{ y: [0, -7, 0], rotate: [0, i % 2 ? 0.8 : -0.8, 0] }} transition={{ duration: 5 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
            className="rounded-[20px] border border-line bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/.04),0_14px_34px_-14px_rgb(0_0_0/.22)]">
            <span className="grid size-10 place-items-center rounded-[12px]" style={{ background: `color-mix(in oklab, ${c.tone} 14%, var(--card))`, color: c.tone }}><HugeiconsIcon icon={c.icon} size={19} strokeWidth={1.7} /></span>
            <p className="mt-5 text-[16px] font-semibold tracking-[-0.02em]">{c.title}</p>
            <p className="mt-1 text-[13.5px] leading-snug text-muted">{c.body}</p>
            {c.cal && <MiniCal />}
          </motion.div>
        </motion.div>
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

  const front = (
    <div className="relative grid min-h-[640px] items-center gap-10 overflow-hidden bg-card px-6 py-14 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-12 md:py-16">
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
export function Underlay() {
  return (
    <div aria-hidden="true" className="fixed inset-x-0 bottom-0 -z-10 flex h-[48vh] flex-col overflow-hidden bg-orange">
      <div className="relative mt-auto flex justify-center overflow-hidden">
        <StudioLine className="block w-full min-w-[1100px] shrink-0" />
      </div>
    </div>
  )
}
