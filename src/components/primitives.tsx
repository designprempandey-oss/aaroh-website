import * as React from 'react'
import { motion, useInView, useMotionValue, useSpring, type Variants } from 'motion/react'
import logo from '@/assets/aaroh-logo.json'
import { cn } from '@/lib/utils'
import { sfx } from '@/lib/sfx'
import { Invert } from '@/lib/theme'
import { navigate, href as routeHref } from '@/lib/route'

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
export function RevealItem({ children, className, as = 'div' }: { children: React.ReactNode; className?: string; as?: 'div' | 'li' | 'p' | 'h1' | 'h2' | 'h3' | 'ul' | 'span' }) {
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
  return <span className="hl">{children}</span>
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
const MEET = asset('svg/google-meet.svg')
const pub = (p: string) => `${import.meta.env.BASE_URL}${p}`
/* the folder from Figma (closed and open), in our blue: the front flap morphs between its two shapes */
const FOLDER_BACK = 'M9.98221e-06 3.21432C4.46919e-06 1.43912 1.43909 2.6226e-05 3.2143 2.6226e-05H12.4733C13.1687 2.6226e-05 13.8454 0.225568 14.4018 0.642802L17.9733 3.32126C18.5297 3.73849 19.2064 3.96403 19.9018 3.96403H30.4822C32.2574 3.96403 33.6965 5.40312 33.6965 7.17832V26.9283C33.6965 28.1118 32.7371 29.0712 31.5537 29.0712H2.14294C0.959478 29.0712 8.7303e-05 28.1118 8.36277e-05 26.9283L9.98221e-06 3.21432Z'
const FLAP_SHUT = 'M2.94392 10.8177L0.400668 26.5855C0.190537 27.8882 1.19657 29.0695 2.51619 29.0695H31.8669C32.9207 29.0695 33.818 28.3034 33.9832 27.2626L36.5033 11.387C36.7631 9.75006 35.4889 8.27239 33.8315 8.28864L5.56206 8.56579C4.25736 8.57858 3.15169 9.52959 2.94392 10.8177Z'
const FLAP_OPEN = 'M7.63278 10.2425L1.19515 26.1216C0.623966 27.5305 1.66075 29.0695 3.18101 29.0695H32.2443C33.1212 29.0695 33.9096 28.5352 34.2346 27.7208L40.5197 11.9678C41.2257 10.1982 39.9107 8.27806 38.0056 8.29674L10.0889 8.57043C9.00774 8.58103 8.03899 9.24055 7.63278 10.2425Z'
function Folder({ open }: { open: boolean }) {
  const t = { type: 'spring' as const, stiffness: 170, damping: 19, mass: 0.9 }
  return (
    <svg viewBox="0 0 42 29.0712" width="42" height="29.0712" fill="none" className="ab__folder-svg">
      <path d={FOLDER_BACK} fill="#2563eb" />
      <motion.path initial={false} animate={{ d: open ? FLAP_OPEN : FLAP_SHUT }} transition={t} fill="#60a5fa" />
    </svg>
  )
}
/* three of our files that fan out of the folder on hover */
const PEEK = ['media/swipe/oryne-hero-design.t.jpg', 'media/swipe/dashboard-designs-1.t.jpg', 'media/swipe/branding-1.t.jpg'].map(pub)
const FAN = [{ x: -78, y: -58, r: -11 }, { x: 0, y: -66, r: 0 }, { x: 78, y: -58, r: 11 }]
export const CAL = 'https://cal.com/prempandey/15min'
/** Every Book a call button (except the final CTA) goes to the booking page, with the warm page turn. */
export const toBook = (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); navigate('/book', { x: e.clientX, y: e.clientY }) }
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
  const text = label ?? (call ? 'Book A Call' : 'See more works')
  const icon = call ? (
    <span className="ab__icon" aria-hidden="true">
      {/* on hover one Meet mark drops out and a new one drops in from above */}
      <motion.span className="absolute inset-0" animate={{ y: hover ? '100%' : '0%' }} transition={{ type: 'spring', duration: 0.45, bounce: 0.25 }}>
        <img src={MEET} alt="" style={{ top: '-100%', filter: kind === 'orange' ? 'brightness(0) invert(1)' : undefined }} />
        <img src={MEET} alt="" style={{ top: 0, filter: kind === 'orange' ? 'brightness(0) invert(1)' : undefined }} />
      </motion.span>
    </span>
  ) : (
    <span className="ab__icon ab__folder" aria-hidden="true">
      <Folder open={hover} />
    </span>
  )
  /* the folder opens and three files fan up out of it, behind the button */
  const [peeked, setPeeked] = React.useState(false)
  React.useEffect(() => { if (hover) setPeeked(true) }, [hover])
  const fan = !call && peeked && (
    <span aria-hidden="true" className="ab__fan">
      {FAN.map((p, i) => (
        <motion.span key={i} className="ab__card" initial={{ x: 0, y: 10, rotate: 0, scale: 0.3, opacity: 0 }}
          animate={hover ? { x: p.x * (small ? 0.75 : 1), y: p.y * (small ? 0.8 : 1), rotate: p.r, scale: small ? 0.8 : 1, opacity: 1 } : { x: 0, y: 10, rotate: 0, scale: 0.3, opacity: 0 }}
          transition={{ type: 'spring', duration: hover ? 0.75 : 0.4, bounce: hover ? 0.22 : 0, delay: hover ? 0.06 + 0.05 * [1, 0, 2][i] : 0 }}>
          <img src={PEEK[i]} alt="" decoding="async" />
        </motion.span>
      ))}
    </span>
  )
  const inner = (
    <>{fan}<motion.span className="relative z-[1] inline-flex items-center gap-[inherit]" style={{ x: ix, y: iy }}>
      {icon}
      <span>{text}</span>
    </motion.span></>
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
    call && !href
      ? <motion.a ref={ref as React.Ref<HTMLAnchorElement>} href={routeHref('/book')} onClick={toBook} {...props}>{inner}{children}</motion.a>
      : href ? <motion.a ref={ref as React.Ref<HTMLAnchorElement>} href={href} target="_blank" rel="noopener" {...props}>{inner}{children}</motion.a>
      : <motion.a ref={ref as React.Ref<HTMLAnchorElement>} href={routeHref('/swipe-files')} {...props}>{inner}{children}</motion.a>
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
