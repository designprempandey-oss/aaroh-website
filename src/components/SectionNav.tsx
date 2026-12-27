import * as React from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { sfx, scaleNote } from '@/lib/sfx'
import { backdrop, menuItem, EASE_OUT, D } from '@/lib/motion'

export type Sections = readonly (readonly [string, string])[]
const HOME: Sections = [
  ['top', 'Overview'], ['problems', 'Problems'], ['services', 'Services'], ['work', 'Case studies'], ['process', 'Process'],
  ['pricing', 'Pricing'], ['testimonials', 'Founders'], ['guarantee', 'Guarantee'], ['faq', 'FAQ'], ['cta', 'Book a call'],
] as const
const PER = 5                                   // ticks per section: one long, four short
const SP = 9                                    // px between ticks
const countOf = (n: number) => (n - 1) * PER + 1   // the last section has just its long tick
const OFFSET = 84                               // sections land below the floating nav

/**
 * A ruler of ticks on the right edge. There is no separate marker: the
 * ruler's own ticks light up where you are. The scroll position maps to a
 * continuous point on the ruler (top of the page = first tick, each
 * section's start = its long tick, everything in between interpolated),
 * and the ticks around that point grow and turn orange with a soft
 * falloff, so it glides with the scroll instead of jumping.
 * Hover the ruler and the ticks swell under the pointer like a dock and
 * the section names appear.
 */
function Tick({ i, pos, my, label, onGo }: { i: number; pos: MotionValue<number>; my: MotionValue<number>; label?: string; onGo?: () => void }) {
  const major = i % PER === 0
  const y = i * SP
  const act = useTransform(pos, (p) => Math.max(0, 1 - Math.abs(p - i) / 1.8))
  const near = useTransform(my, (m) => Math.max(0, 1 - Math.abs(m - y) / 54))
  const width = useTransform([act, near], ([a, n]: number[]) => (major ? 12 : 6) + Math.max(a * a * (major ? 14 : 16), n * n * (major ? 14 : 10)))
  const w = useSpring(width, { stiffness: 500, damping: 40, mass: 0.35 })
  const base = useTransform(near, (n) => (major ? 0.5 : 0.28) + n * 0.5)
  const lab = useSpring(useTransform(my, (m) => (m < -1e5 ? 0 : 0.4 + Math.max(0, 1 - Math.abs(m - y) / 80) * 0.6)), { stiffness: 300, damping: 30 })
  const lx = useTransform(lab, (v) => (1 - v) * 8)
  return (
    <div className="absolute right-0 flex h-[9px] -translate-y-1/2 items-center" style={{ top: y }}>
      {label && (
        <motion.button type="button" tabIndex={-1} onClick={onGo} style={{ opacity: lab, x: lx }}
          className="mr-3 whitespace-nowrap text-[12.5px] tracking-[-0.01em] text-muted transition-colors hover:text-ink">{label}</motion.button>
      )}
      <motion.span className="relative block h-px" style={{ width: w }}>
        <motion.i className="absolute inset-0 block rounded-full bg-ink" style={{ opacity: base }} />
        <motion.i className="absolute inset-0 block rounded-full bg-orange" style={{ opacity: act }} />
      </motion.span>
    </div>
  )
}

export function SectionNav({ sections: SECTIONS = HOME }: { sections?: Sections }) {
  const COUNT = countOf(SECTIONS.length), H = (COUNT - 1) * SP
  const [hover, setHover] = React.useState(false)
  const [active, setActive] = React.useState(0)
  /* the page has lifted off the orange floor: the ruler measures the page, so it goes with it */
  const [away, setAway] = React.useState(false)
  const my = useMotionValue(-1e6)
  const raw = useMotionValue(0)
  const pos = useSpring(raw, { stiffness: 140, damping: 26, mass: 0.5 })
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        const max = document.documentElement.scrollHeight - window.innerHeight
        /* where each section starts, in scroll terms (clamped to what can be reached) */
        const starts = SECTIONS.map(([id], i) => {
          const el = document.getElementById(id)
          if (!el || i === 0) return 0
          return Math.min(max, el.getBoundingClientRect().top + y - OFFSET)
        })
        let s = 0
        for (let i = 0; i < starts.length; i++) if (y >= starts[i] - 1) s = i
        const a = starts[s], b = s < starts.length - 1 ? starts[s + 1] : a
        const frac = b > a ? Math.min(1, Math.max(0, (y - a) / (b - a))) : 0
        raw.set(Math.min(COUNT - 1, (s + frac) * PER))
        setActive(s)
        const page = document.querySelector('[data-sheet]')?.getBoundingClientRect().bottom ?? Infinity
        setAway(page < window.innerHeight * 0.8)
      })
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true }); window.addEventListener('resize', measure)
    const ro = new ResizeObserver(measure); ro.observe(document.body)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) }
  }, [raw, SECTIONS, COUNT])

  const go = (s: number) => { sfx('step', { transpose: scaleNote(s) - 5 }); const id = SECTIONS[s][0]; if (s === 0) window.scrollTo({ top: 0, behavior: 'smooth' }); else { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.dispatchEvent(new CustomEvent('aaroh:need', { detail: id })) } }
  const local = (e: { clientY: number }) => e.clientY - ref.current!.getBoundingClientRect().top
  const last = React.useRef(-1)

  return (
    <>
    <MobileSpy key={SECTIONS[0][0] + SECTIONS.length} sections={SECTIONS} active={active} pos={pos} go={go} />
    <nav aria-label="Sections" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 transition-[opacity,visibility] duration-200 data-away:invisible data-away:opacity-0 xl:block" data-away={away ? '' : undefined}>
      <ul className="sr-only">{SECTIONS.map(([id, l], i) => <li key={id}><a href={`#${id}`} aria-current={i === active ? 'true' : undefined}>{l}</a></li>)}</ul>
      <div ref={ref} aria-hidden="true" data-sound="none" className="relative w-[130px] cursor-pointer" style={{ height: H }}
        onPointerEnter={() => setHover(true)}
        onPointerMove={(e) => { const y = local(e); my.set(y); const t = Math.round(y / SP); if (t !== last.current) { last.current = t; if (t % PER === 0) sfx('notch', { transpose: scaleNote(t / PER) - 12, gain: 0.7 }) } }}
        onPointerLeave={() => { setHover(false); my.set(-1e6); last.current = -1 }}
        onClick={(e) => go(Math.max(0, Math.min(SECTIONS.length - 1, Math.round(local(e) / (PER * SP)))))}>
        <div className="absolute -inset-y-5 -left-3 right-0" />
        {Array.from({ length: COUNT }, (_, i) => (
          <Tick key={i} i={i} pos={pos} my={my} label={hover && i % PER === 0 ? SECTIONS[i / PER][1] : undefined} onGo={() => go(i / PER)} />
        ))}
      </div>
    </nav>
    </>
  )
}

/**
 * Phones: the same ruler, folded into a small pill at the bottom. It shows
 * where you are (ticks fill as you scroll, plus the section's name); tap it
 * and the whole ruler opens as an overlay with every section to jump to.
 */
function MobileSpy({ sections: SECTIONS, active, pos, go }: { sections: Sections; active: number; pos: MotionValue<number>; go: (s: number) => void }) {
  const COUNT = countOf(SECTIONS.length)
  const [open, setOpen] = React.useState(false)
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => { const on = () => setShown(window.scrollY > window.innerHeight * 0.6 && window.scrollY + window.innerHeight < document.documentElement.scrollHeight - window.innerHeight * 0.4 - 220); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on) }, [])
  React.useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [open])
  const fill = useTransform(pos, (p) => `${(p / (COUNT - 1)) * 100}%`)
  const silk = { type: 'spring' as const, duration: 0.5, bounce: 0.12 }
  return (
    <div className="xl:hidden">
      <AnimatePresence>
        {shown && !open && (
          <motion.button type="button" data-sound="open" onClick={() => setOpen(true)} aria-label={`Sections: ${SECTIONS[active][1]}. Open the section list`}
            initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }} transition={silk}
            className="fixed bottom-4 left-1/2 z-40 flex h-11 -translate-x-1/2 items-center gap-3 rounded-full border border-line bg-card/85 pl-4 pr-3 text-[13.5px] font-medium text-ink shadow-[var(--shadow-lg)] backdrop-blur-xl">
            <span className="relative flex h-3 w-[66px] items-center justify-between" aria-hidden="true">
              {Array.from({ length: SECTIONS.length }, (_, i) => <i key={i} className={i === active ? 'h-3 w-px bg-orange' : i < active ? 'h-2 w-px bg-ink/60' : 'h-1.5 w-px bg-ink/25'} />)}
              <motion.i className="absolute -bottom-1 left-0 h-px bg-orange" style={{ width: fill }} />
            </span>
            <span className="relative h-5 min-w-[84px] overflow-hidden text-left">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={active} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={silk} className="absolute left-0 top-0 whitespace-nowrap">{SECTIONS[active][1]}</motion.span>
              </AnimatePresence>
            </span>
            <span className="text-[12px] tabular-nums text-muted">{active + 1}/{SECTIONS.length}</span>
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] flex items-end bg-paper/70 backdrop-blur-xl" {...backdrop} onClick={() => setOpen(false)}>
            {/* a sheet from the bottom edge: in on the smooth ease-out, out quicker */}
            <motion.nav aria-label="Sections" initial={{ y: 24, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1, transition: { duration: D.fast, ease: EASE_OUT } }} exit={{ y: 16, opacity: 0, scale: 0.98, transition: { duration: D.quick, ease: EASE_OUT } }} style={{ transformOrigin: '50% 100%' }} onClick={(e) => e.stopPropagation()}
              className="mx-3 mb-3 w-full rounded-[24px] border border-line bg-card p-3 shadow-[var(--shadow-lg)]">
              <div className="flex items-center justify-between px-3 pb-2 pt-1"><span className="text-[13px] text-muted">Jump to</span><button type="button" onClick={() => setOpen(false)} className="h-8 rounded-full bg-paper-2 px-3 text-[13px] font-medium text-ink-2">Close</button></div>
              <ul>
                {SECTIONS.map(([id, l], i) => (
                  <motion.li key={id} {...menuItem(i)}>
                    <button type="button" data-sound="none" onClick={() => { setOpen(false); setTimeout(() => go(i), 180) }} aria-current={i === active ? 'true' : undefined}
                      className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left text-[16px] tracking-[-0.01em] active:bg-paper-2">
                      <span className="flex w-7 flex-col gap-[3px]" aria-hidden="true">
                        <i className={i === active ? 'block h-px w-7 bg-orange' : 'block h-px w-4 bg-ink/45'} />
                      </span>
                      <span className={i === active ? 'font-medium text-ink' : 'text-ink-2'}>{l}</span>
                      {i === active && <span className="ml-auto text-[12px] text-orange">You’re here</span>}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
