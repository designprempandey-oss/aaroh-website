import * as React from 'react'
import { motion, useInView, useMotionValue, useSpring, type Variants } from 'motion/react'
import logo from '@/assets/aaroh-logo.json'
import { cn } from '@/lib/utils'
import { sfx } from '@/lib/sfx'
import { Invert } from '@/lib/theme'

/** Apple-like motion: soft springs with almost no overshoot, long ease-outs. */
export const spring = { type: 'spring' as const, duration: 0.6, bounce: 0.12 }
export const soft = { type: 'spring' as const, duration: 0.9, bounce: 0.08 }
export const ease = [0.22, 1, 0.36, 1] as const

export const asset = (p: string) => `${import.meta.env.BASE_URL}assets/${p}`

export function Mark({ fill = 'var(--orange)' }: { lift?: number; fill?: string }) {
  return <path d={logo.mark} fill={fill} />
}

/** The Aaroh wordmark: orange A-mark + "aaroh" in currentColor. */
export function Logo({ className, markOnly, lift }: { className?: string; markOnly?: boolean; lift?: number }) {
  return (
    <svg viewBox={markOnly ? '0 10 221 232' : '0 10 728 232'} className={className} role="img" aria-label="Aaroh" overflow="visible">
      <Mark lift={lift} />
      {!markOnly && <path d={logo.word} fill="currentColor" />}
    </svg>
  )
}

/* ------------------------------ Reveal ------------------------------ */
export function Reveal({ children, className, delay = 0, stagger = 0.07 }: { children: React.ReactNode; className?: string; delay?: number; stagger?: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const v: Variants = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }
  return <motion.div ref={ref} className={className} variants={v} initial="hidden" animate={inView ? 'show' : 'hidden'}>{children}</motion.div>
}
export const item: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1, ease } },
}
export function RevealItem({ children, className, as = 'div' }: { children: React.ReactNode; className?: string; as?: 'div' | 'li' | 'p' | 'h2' | 'span' }) {
  const C = motion[as] as typeof motion.div
  return <C className={className} variants={item}>{children}</C>
}

/* --------------------- Section label (beam pill) --------------------- */
export function SectionLabel({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="beam group/chip cursor-default transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-0.5">
      <span className="relative z-[1] inline-flex h-8 items-center gap-2 overflow-hidden rounded-full border border-line bg-card px-3.5 text-[13.5px] font-medium text-ink-2 transition-[color,border-color,box-shadow] duration-300 group-hover/chip:border-line-2 group-hover/chip:text-ink group-hover/chip:shadow-[var(--shadow)]">
        {/* a soft sheen sweeps across on hover */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-0 transition-[transform,opacity] duration-700 group-hover/chip:translate-x-[300%] group-hover/chip:opacity-100 dark:via-white/10" />
        {icon && <span className="grid size-4 place-items-center text-muted transition-colors duration-300 group-hover/chip:text-orange">{icon}</span>}
        <span className="relative">{children}</span>
      </span>
    </span>
  )
}

/* The highlighted words get a hand-drawn orange stroke under them that
   draws itself in when the heading comes into view. */
export function Swash({ children }: { children: React.ReactNode }) {
  return (
    <span className="hl relative inline-block">
      {children}
      <motion.svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.12em] left-[2%] h-[0.22em] w-[96%] overflow-visible text-orange">
        <motion.path d="M2 8.5C40 3.5 92 2.2 128 3.6c26 1 48 2.6 70 4.4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 0.85 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.9, ease, delay: 0.55 }} />
      </motion.svg>
    </span>
  )
}

/* ------------------------------ Heading ------------------------------ */
export function SectionHead({ label, icon, title, sub, align = 'center', className, children, titleClass }: {
  label?: string; icon?: React.ReactNode; title: [string, string] | string[]; sub?: React.ReactNode; align?: 'center' | 'left'; className?: string; children?: React.ReactNode; titleClass?: string
}) {
  return (
    <Reveal className={cn('flex flex-col gap-4', align === 'center' ? 'items-center text-center' : 'items-start text-left', className)}>
      {label && <RevealItem><SectionLabel icon={icon}>{label}</SectionLabel></RevealItem>}
      <RevealItem as="h2" className={cn('max-w-[20ch] text-[34px] md:text-[clamp(30px,3.6vw,46px)] font-semibold leading-[1.05] tracking-[-0.045em] text-balance', titleClass)}>
        {title[0]}{' '}<Swash>{title[1]}</Swash>
      </RevealItem>
      {sub && <RevealItem as="p" className={cn('max-w-[56ch] text-[17px] leading-[1.6] text-muted text-pretty', align === 'center' && 'mx-auto')}>{sub}</RevealItem>}
      {children}
    </Reveal>
  )
}

/* ------------------------- Numbered ruler ------------------------- */
export function Ruler({ side }: { side: 'l' | 'r' }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [h, setH] = React.useState(0)
  React.useEffect(() => { const el = ref.current!; const ro = new ResizeObserver(() => setH(el.clientHeight)); ro.observe(el); return () => ro.disconnect() }, [])
  const marks = Math.floor(h / 10)
  return (
    <div ref={ref} aria-hidden="true" className={cn('pointer-events-none absolute inset-y-0 hidden w-7 select-none xl:block', side === 'l' ? '-left-10' : '-right-10')}>
      <svg width="28" height={h} className="block">
        {Array.from({ length: marks }, (_, i) => {
          const y = i * 10 + 0.5, big = i % 10 === 0, mid = i % 5 === 0
          const x1 = side === 'l' ? 28 - (big ? 10 : mid ? 7 : 4) : 0, x2 = side === 'l' ? 28 : big ? 10 : mid ? 7 : 4
          return (
            <g key={i}>
              <line x1={x1} x2={x2} y1={y} y2={y} stroke="var(--line-2)" strokeWidth="1" />
              {big && i > 0 && <text x={side === 'l' ? 12 : 16} y={y + 3} fontSize="9" fill="var(--faint)" textAnchor="middle" transform={`rotate(-90 ${side === 'l' ? 12 : 16} ${y})`} fontFamily="ui-monospace, Menlo, monospace">{i * 10}</text>}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** Section frame: rails + corner dots + rulers (AlignUI). `invert` puts the
 *  section in the opposite theme (a dark band on a light page). */
export function Rail({ children, id, className, inner, dots = true, rulers = true, invert = false, lazy = true }: { children: React.ReactNode; id?: string; className?: string; inner?: string; dots?: boolean; rulers?: boolean; invert?: boolean; lazy?: boolean }) {
  /* lazy: the browser skips layout and paint for the section while it's far off screen (content-visibility) */
  className = cn(lazy && '[content-visibility:auto] [contain-intrinsic-size:auto_900px]', className)
  const body = (
    <div className={cn('rails wrap relative mx-auto w-full border-t border-line', inner)}>
      {rulers && <Ruler side="l" />}
      {dots && <><span className="dot -left-[5px] -top-[5px]" /><span className="dot -right-[5px] -top-[5px]" /></>}
      {children}
    </div>
  )
  return invert
    ? <Invert as="section" id={id} className={cn('relative px-4 md:px-10', className)}>{body}</Invert>
    : <section id={id} className={cn('relative px-4 md:px-10', className)}>{body}</section>
}

/* ---------------- Buttons: the original site's buttons ---------------- */
type BtnKind = 'call-big' | 'call-small' | 'work-big' | 'work-small' | 'orange'
const MEET = asset('images/mYZcuk9fNMef2nfjLklvZOG0J0.png')
const MEET_WHITE = asset('images/waVQQ2YxWCUTqCqFstyMPF0M0Is.png')
const FIGMA = asset('images/TGeObKruzrEmA4vbYBrd13uWDY.png')
export const CAL = 'https://cal.com/prempandey/15min'
export const WORK = 'https://www.figma.com/proto/9GkokkLLwntq8JGKTiDU5h/Recent-Works?node-id=1-736&p=f&viewport=112%2C444%2C0.04&t=WdXd2qHTRtrXmr8q-1&scaling=contain&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A736'

/**
 * The button family. Call buttons swap the Meet icon (one drops out, a new
 * one drops in), the work button spins its Figma mark, the label rolls up,
 * and the button is magnetic: it leans toward the pointer and springs back.
 */
export const AButton = React.forwardRef<HTMLElement, {
  kind: BtnKind; label?: string; href?: string; onClick?: () => void; full?: boolean; className?: string; children?: React.ReactNode; arrow?: boolean
}>(function AButton({ kind, label, href, onClick, full, className, children, }, ref) {
  const call = kind.startsWith('call') || kind === 'orange'
  const small = kind.endsWith('small')
  const variant = kind === 'orange' ? 'orange' : call ? 'primary' : 'secondary'
  const [hover, setHover] = React.useState(false)
  const mx = useMotionValue(0), my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 260, damping: 18, mass: 0.6 }), y = useSpring(my, { stiffness: 260, damping: 18, mass: 0.6 })
  const ix = useSpring(useMotionValue(0), { stiffness: 260, damping: 20 }), iy = useSpring(useMotionValue(0), { stiffness: 260, damping: 20 })
  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
    mx.set(dx * 0.22); my.set(dy * 0.36); ix.set(dx * 0.08); iy.set(dy * 0.12)
  }
  const leave = () => { mx.set(0); my.set(0); ix.set(0); iy.set(0); setHover(false) }
  const text = label ?? (call ? 'Book A Call' : 'Recent works')
  const icon = call ? (
    <span className="ab__icon" aria-hidden="true">
      <motion.span className="absolute inset-0" animate={{ y: hover ? '100%' : '0%' }} transition={{ type: 'spring', duration: 0.45, bounce: 0.25 }}>
        <img src={kind === 'orange' ? MEET_WHITE : MEET} alt="" style={{ top: '-100%' }} />
        <img src={kind === 'orange' ? MEET_WHITE : MEET} alt="" style={{ top: 0 }} />
      </motion.span>
    </span>
  ) : (
    <span className="ab__icon" aria-hidden="true"><motion.img src={FIGMA} alt="" style={{ top: 0 }} animate={{ rotate: hover ? 360 : 0 }} transition={{ type: 'spring', duration: 0.6, bounce: 0.2 }} /></span>
  )
  const inner = (
    <motion.span className="relative z-[1] inline-flex items-center gap-[inherit]" style={{ x: ix, y: iy }}>
      {icon}
      <span>{text}</span>
    </motion.span>
  )
  const cls = cn('ab', small ? 'ab--sm' : 'ab--lg', `ab--${variant}`, full && 'w-full', className)
  const props = {
    className: cls, style: { x, y },
    onPointerEnter: () => setHover(true), onPointerMove: move, onPointerLeave: leave,
    whileTap: { scale: 0.96 }, transition: { type: 'spring' as const, duration: 0.35, bounce: 0.3 },
  }
  return onClick && !href ? (
    <motion.button ref={ref as React.Ref<HTMLButtonElement>} type="button" onClick={onClick} data-nosfx {...props}>{inner}{children}</motion.button>
  ) : (
    <motion.a ref={ref as React.Ref<HTMLAnchorElement>} href={href ?? (call ? CAL : WORK)} target="_blank" rel="noopener" {...props}>{inner}{children}</motion.a>
  )
})

export const Arrow = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" className={className}><path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
export const Check = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className={className}><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

/** Text link with an arrow that nudges on hover. */
export function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} className={cn('group inline-flex items-center gap-1.5 text-[15px] font-medium text-ink underline decoration-line-2 decoration-1 underline-offset-[6px] transition-colors hover:decoration-ink', className)}>
      {children} <Arrow className="transition-transform duration-300 group-hover:translate-x-0.5" />
    </a>
  )
}
