import * as React from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { sfx } from '@/lib/sfx'

const SECTIONS = [
  ['top', 'Overview'], ['problems', 'Problems'], ['services', 'Services'], ['work', 'Case studies'], ['process', 'Process'],
  ['play', 'Play'], ['pricing', 'Pricing'], ['guarantee', 'Guarantee'], ['testimonials', 'Founders'], ['faq', 'FAQ'], ['cta', 'Book a call'],
] as const
const PER = 5                                   // ticks per section: one long, four short
const SP = 9                                    // px between ticks
const COUNT = (SECTIONS.length - 1) * PER + 1   // the last section has just its long tick
const H = (COUNT - 1) * SP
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

export function SectionNav() {
  const [hover, setHover] = React.useState(false)
  const [active, setActive] = React.useState(0)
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
      })
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true }); window.addEventListener('resize', measure)
    const ro = new ResizeObserver(measure); ro.observe(document.body)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) }
  }, [raw])

  const go = (s: number) => { sfx('tick'); const id = SECTIONS[s][0]; if (s === 0) window.scrollTo({ top: 0, behavior: 'smooth' }); else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const local = (e: { clientY: number }) => e.clientY - ref.current!.getBoundingClientRect().top
  const last = React.useRef(-1)

  return (
    <nav aria-label="Sections" data-nosfx className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      <ul className="sr-only">{SECTIONS.map(([id, l], i) => <li key={id}><a href={`#${id}`} aria-current={i === active ? 'true' : undefined}>{l}</a></li>)}</ul>
      <div ref={ref} aria-hidden="true" className="relative w-[130px] cursor-pointer" style={{ height: H }}
        onPointerEnter={() => setHover(true)}
        onPointerMove={(e) => { const y = local(e); my.set(y); const t = Math.round(y / SP); if (t !== last.current) { last.current = t; if (t % PER === 0) sfx('tick') } }}
        onPointerLeave={() => { setHover(false); my.set(-1e6); last.current = -1 }}
        onClick={(e) => go(Math.max(0, Math.min(SECTIONS.length - 1, Math.round(local(e) / (PER * SP)))))}>
        <div className="absolute -inset-y-5 -left-3 right-0" />
        {Array.from({ length: COUNT }, (_, i) => (
          <Tick key={i} i={i} pos={pos} my={my} label={hover && i % PER === 0 ? SECTIONS[i / PER][1] : undefined} onGo={() => go(i / PER)} />
        ))}
      </div>
    </nav>
  )
}
