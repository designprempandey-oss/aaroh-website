import * as React from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { sfx } from '@/lib/sfx'

const SECTIONS = [
  ['top', 'Overview'], ['problems', 'Problems'], ['services', 'Services'], ['work', 'Case studies'], ['process', 'Process'],
  ['play', 'Play'], ['pricing', 'Pricing'], ['guarantee', 'Guarantee'], ['testimonials', 'Founders'], ['faq', 'FAQ'], ['cta', 'Book a call'],
] as const
const PER = 5          // ticks per section: one long, four short
const SP = 8           // px between ticks
const H = (SECTIONS.length - 1) * PER * SP
const REACH = 56       // px over which the pointer swells the ticks

/** One tick. It swells like a dock icon as the pointer comes near, and its
 *  label fades in only while the ruler is hovered. */
function Tick({ y, major, label, my, active, onGo }: { y: number; major: boolean; label?: string; my: MotionValue<number>; active: boolean; onGo?: () => void }) {
  const near = useTransform(my, (m) => Math.max(0, 1 - Math.abs(m - y) / REACH))
  const w = useSpring(useTransform(near, (n) => (major ? 12 : 6) + n * n * (major ? 16 : 10)), { stiffness: 420, damping: 32, mass: 0.4 })
  const op = useSpring(useTransform(near, (n) => (major ? 0.55 : 0.35) + n * 0.45), { stiffness: 300, damping: 30 })
  const lab = useSpring(useTransform(my, (m) => (m < -1e5 ? 0 : 0.35 + Math.max(0, 1 - Math.abs(m - y) / (REACH * 1.6)) * 0.65)), { stiffness: 260, damping: 28 })
  const lx = useTransform(lab, (v) => (1 - v) * 10)
  const lb = useTransform(lab, (v) => `blur(${(1 - v) * 4}px)`)
  return (
    <div className="absolute right-0 flex items-center" style={{ top: y, transform: 'translateY(-50%)' }}>
      {label && (
        <motion.button type="button" tabIndex={-1} onClick={onGo} style={{ opacity: lab, x: lx, filter: lb }}
          className={'mr-3 whitespace-nowrap text-[12.5px] tracking-[-0.01em] ' + (active ? 'font-medium text-ink' : 'text-muted hover:text-ink')}>{label}</motion.button>
      )}
      <motion.i className={'block h-px rounded-full ' + (active && major ? 'bg-ink' : 'bg-ink')} style={{ width: w, opacity: active && major ? 1 : op }} />
    </div>
  )
}

export function SectionNav() {
  const [active, setActive] = React.useState(0)
  const [hover, setHover] = React.useState(false)
  const my = useMotionValue(-1e6)
  const prog = useMotionValue(0)
  const head = useSpring(prog, { stiffness: 180, damping: 30, mass: 0.6 })
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const els = SECTIONS.map(([id]) => document.getElementById(id))
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const mid = window.innerHeight * 0.4
        const tops = els.map((el) => (el ? el.getBoundingClientRect().top : Infinity))
        let a = 0
        tops.forEach((t, i) => { if (t < mid) a = i })
        const next = tops[a + 1]
        const frac = next !== undefined && Number.isFinite(next) ? Math.max(0, Math.min(1, (mid - tops[a]) / (next - tops[a]))) : 0
        prog.set((a + frac) * PER * SP)
        setActive(a)
      })
    }
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [prog])

  const go = (i: number) => { sfx('tick'); document.getElementById(SECTIONS[i][0])?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const local = (e: { clientY: number }) => e.clientY - ref.current!.getBoundingClientRect().top
  const lastTick = React.useRef(-1)

  const ticks: React.ReactNode[] = []
  for (let s = 0; s < SECTIONS.length; s++) {
    for (let k = 0; k < (s === SECTIONS.length - 1 ? 1 : PER); k++) {
      const y = (s * PER + k) * SP
      ticks.push(<Tick key={`${s}-${k}`} y={y} major={k === 0} my={my} active={s === active} label={k === 0 && hover ? SECTIONS[s][1] : undefined} onGo={() => go(s)} />)
    }
  }

  return (
    <nav aria-label="Sections" data-nosfx className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      {/* screen-reader / keyboard list */}
      <ul className="sr-only">{SECTIONS.map(([id, l], i) => <li key={id}><a href={`#${id}`} aria-current={i === active ? 'true' : undefined}>{l}</a></li>)}</ul>
      <div ref={ref} aria-hidden="true" className="relative w-[140px] cursor-pointer" style={{ height: H }}
        onPointerEnter={() => setHover(true)}
        onPointerMove={(e) => {
          const y = local(e); my.set(y)
          const t = Math.round(y / SP); if (t !== lastTick.current) { lastTick.current = t; if (t % PER === 0) sfx('tick') }
        }}
        onPointerLeave={() => { setHover(false); my.set(-1e6); lastTick.current = -1 }}
        onClick={(e) => go(Math.max(0, Math.min(SECTIONS.length - 1, Math.round(local(e) / (PER * SP)))))}>
        <div className="absolute -inset-y-6 -left-4 right-0" />
        {ticks}
        {/* the playhead glides with the scroll, between sections too */}
        <motion.div className="pointer-events-none absolute right-0 flex items-center" style={{ top: head, y: '-50%' }}>
          <span className="block h-[2px] w-[30px] rounded-full bg-orange shadow-[0_0_10px_rgb(255_86_0/.45)]" />
        </motion.div>
      </div>
    </nav>
  )
}
