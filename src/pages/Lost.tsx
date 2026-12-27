import * as React from 'react'
import { motion, AnimatePresence, useAnimationControls } from 'motion/react'
import { Logo, TextLink, spring } from '@/components/primitives'
import { Browser, Btn } from '@/components/kit'
import { href } from '@/lib/route'
import { useCalm } from '@/lib/calm'
import { useTheme } from '@/lib/theme'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { D, EASE_OUT } from '@/lib/motion'

/* 404. The page you asked for has come apart: put its six pieces back (drag them, or just
   press them) and it turns into a page that works. The way out never depends on playing. */
type Piece = { id: string; label: string; slot: [number, number, number, number]; mess: [number, number, number] }
const PIECES: Piece[] = [
  { id: 'logo', label: 'Logo', slot: [4, 6, 15, 6], mess: [38, 64, -18] },
  { id: 'nav', label: 'Navigation', slot: [62, 6, 34, 5], mess: [6, 46, 11] },
  { id: 'title', label: 'Headline', slot: [12, 25, 76, 13], mess: [22, 4, 6] },
  { id: 'sub', label: 'Subline', slot: [22, 42, 56, 4], mess: [48, 82, -9] },
  { id: 'cta', label: 'Button', slot: [40, 52, 20, 9], mess: [72, 30, 22] },
  { id: 'shot', label: 'Product shot', slot: [8, 67, 84, 28], mess: [-6, 60, -7] },
]

function PieceView({ id, fixed }: { id: string; fixed: boolean }) {
  switch (id) {
    case 'logo': return <div className="flex h-full items-center"><Logo className={cn('h-[70%] w-auto', fixed ? 'text-ink' : 'text-faint')} /></div>
    case 'nav': return <div className="flex h-full items-center justify-end gap-[6%]">{['Work', 'Pricing', 'FAQ'].map((n) => <span key={n} className={cn('h-[55%] flex-1 rounded-full', fixed ? 'bg-line-2' : 'bg-[#c7ff4d]')} />)}<span className={cn('h-full w-[28%] rounded-full', fixed ? 'bg-ink' : 'bg-[#7b5cff]')} /></div>
    case 'title': return <p className={cn('flex h-full items-center justify-center text-center font-semibold leading-none tracking-[-0.05em]', fixed ? 'text-[clamp(14px,2.6vw,26px)] text-ink' : 'font-serif text-[clamp(13px,2.2vw,22px)] italic text-[#7b5cff]')}>{fixed ? <span>Good as <span className="hl">new.</span></span> : '10x your synergy with AI!!'}</p>
    case 'sub': return <div className="flex h-full items-center justify-center gap-[3%]"><span className={cn('h-[70%] w-[46%] rounded-full', fixed ? 'bg-line-2' : 'bg-[#ffd1f0]')} /><span className={cn('h-[70%] w-[32%] rounded-full', fixed ? 'bg-line-2' : 'bg-[#ffd1f0]')} /></div>
    case 'cta': return <div className={cn('grid h-full place-items-center rounded-ctl text-[clamp(9px,1.2vw,13px)] font-medium', fixed ? 'bg-ink text-paper' : 'bg-[#e5e5e5] text-[#a3a3a3]')}>{fixed ? 'Go home' : 'Click here'}</div>
    default: return <div className={cn('grid h-full grid-cols-3 gap-[2%] rounded-[10px] p-[2%]', fixed ? 'bg-paper-2' : 'bg-[#2a2a2a]')}>{[0, 1, 2].map((k) => <span key={k} className={cn('rounded-[6px]', fixed ? 'bg-card border border-line' : 'bg-[#444]')} />)}</div>
  }
}

function Block({ p, fixed, onFix, area }: { p: Piece; fixed: boolean; onFix: () => void; area: React.RefObject<HTMLDivElement | null> }) {
  const ctl = useAnimationControls()
  const [x, y, w, h] = p.slot
  const [mx, my, mr] = p.mess
  React.useEffect(() => {
    ctl.start(fixed ? { left: `${x}%`, top: `${y}%`, rotate: 0, x: 0, y: 0 } : { left: `${mx}%`, top: `${my}%`, rotate: mr, x: 0, y: 0 }, { type: 'spring', duration: 0.7, bounce: fixed ? 0.25 : 0.1 })
  }, [fixed, ctl, x, y, mx, my, mr])
  return (
    <motion.button
      type="button"
      aria-label={fixed ? `${p.label} is fixed` : `Fix the ${p.label.toLowerCase()}`}
      disabled={fixed}
      initial={{ left: `${mx}%`, top: `${my}%`, rotate: mr }}
      animate={ctl}
      drag={!fixed}
      dragMomentum={false}
      dragElastic={0.2}
      whileHover={!fixed ? { scale: 1.04 } : undefined}
      whileDrag={{ scale: 1.08, zIndex: 20, cursor: 'grabbing' }}
      onDragEnd={(_, info) => {
        const r = area.current!.getBoundingClientRect()
        const cx = ((info.point.x - r.left) / r.width) * 100, cy = ((info.point.y - r.top) / r.height) * 100
        const near = Math.abs(cx - (x + w / 2)) < Math.max(14, w / 2) && Math.abs(cy - (y + h / 2)) < Math.max(12, h)
        if (near) onFix(); else { sfx('miss'); ctl.start({ x: 0, y: 0 }, spring) }
      }}
      onTap={() => !fixed && onFix()}
      data-sound="none"
      className={cn('absolute touch-none', fixed ? 'cursor-default' : 'cursor-grab rounded-[8px] outline outline-1 outline-dashed outline-orange/60 outline-offset-4')}
      style={{ width: `${w}%`, height: `${h}%` }}
    >
      <PieceView id={p.id} fixed={fixed} />
    </motion.button>
  )
}

/* Confetti: flat Tailwind colours, one burst from the centre. */
const CONF = ['var(--orange)', 'var(--amber)', 'var(--blue)', 'var(--green)', 'var(--rose)', 'var(--violet)']
function Confetti({ run }: { run: number }) {
  const bits = React.useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 320
    return { i, x: Math.cos(a) * v, y: Math.sin(a) * v * 0.7 - 120, r: Math.random() * 720 - 360, c: CONF[i % CONF.length], w: 5 + Math.random() * 6, round: i % 3 === 0, d: 1.4 + Math.random() * 0.8 }
  }), [run]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!run) return null
  return (
    <div key={run} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
      {bits.map((b) => (
        <motion.span key={b.i} className="absolute block" style={{ width: b.w, height: b.round ? b.w : b.w * 0.45, background: b.c, borderRadius: b.round ? 99 : 1.5 }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: b.x, y: [0, b.y, b.y + 260], rotate: b.r, opacity: [1, 1, 0] }} transition={{ duration: b.d, ease: [0.2, 0.7, 0.4, 1], times: [0, 0.45, 1] }} />
      ))}
    </div>
  )
}
export function LostPage({ path }: { path: string }) {
  const calm = useCalm(), { dark } = useTheme()
  const [fixed, setFixed] = React.useState<Record<string, boolean>>({}), [burst, setBurst] = React.useState(0)
  const [took, setTook] = React.useState(0), start = React.useRef(0), area = React.useRef<HTMLDivElement>(null)
  const count = Object.values(fixed).filter(Boolean).length, done = count === PIECES.length
  React.useEffect(() => {
    document.title = 'Page not found · Aaroh'
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.append(m); return () => m.remove()
  }, [])
  const fix = (id: string) => {
    if (fixed[id]) return
    if (!start.current) start.current = performance.now()
    const next = { ...fixed, [id]: true }; setFixed(next)
    if (Object.keys(next).length === PIECES.length) { sfx('win'); setTook((performance.now() - start.current) / 1000); if (!calm) setBurst((b) => b + 1) } else sfx('land')
  }
  const again = () => { setFixed({}); start.current = 0; sfx('shuffle') }
  return (
    <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
      <div className="mx-auto grid min-h-[100svh] max-w-[1240px] items-center gap-10 px-5 pb-20 pt-32 md:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16">
        <div>
          <p className="t-label tnum text-muted">404</p>
          <h1 className="t-title mt-3 [text-wrap:balance]">This page <span className="hl">came apart.</span></h1>
          <p className="t-body mt-4 max-w-[38ch] text-ink-2">Nothing lives at <span className="break-all text-ink">{path}</span>. Put the pieces back, or go somewhere that works.</p>
          <div className="mt-7"><Btn kind="solid" href={href('/')}>Go home</Btn></div>
          <nav aria-label="Other pages" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            <TextLink href={href('/work')}>See the work</TextLink><TextLink href={href('/playground')}>Playground</TextLink><TextLink href={href('/book')}>Book a call</TextLink>
          </nav>
        </div>
        <div>
          <Browser name={`aaroh.studio${path}`} dark={dark} className="!border-line !bg-card shadow-[var(--shadow-lg)]">
            <div ref={area} className="stage-dots relative aspect-[16/10] w-full select-none">
              {PIECES.map((p) => !fixed[p.id] && <span key={p.id} aria-hidden="true" className="absolute rounded-tag border border-dashed border-line-2" style={{ left: `${p.slot[0]}%`, top: `${p.slot[1]}%`, width: `${p.slot[2]}%`, height: `${p.slot[3]}%` }} />)}
              {PIECES.map((p) => <Block key={p.id} p={p} fixed={!!fixed[p.id]} onFix={() => fix(p.id)} area={area} />)}
              {done && <a href={href('/')} aria-label="Go home" className="absolute z-10 rounded-ctl" style={{ left: '40%', top: '52%', width: '20%', height: '9%' }} />}
              <Confetti run={burst} />
            </div>
          </Browser>
          <div className="mt-4 flex min-h-9 items-center justify-between gap-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={done ? 'done' : count} aria-live="polite" className="t-small text-muted" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0, transition: { duration: D.quick, ease: EASE_OUT } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
                {done ? <>Fixed in <span className="tnum text-ink">{took.toFixed(1)}s</span>. We do this for whole products too.</> : count ? <><span className="tnum text-ink">{PIECES.length - count}</span> to go</> : 'Drag a piece to its place, or press it.'}
              </motion.p>
            </AnimatePresence>
            {done && <Btn size="sm" data-sound="none" onClick={again}>Break it again</Btn>}
          </div>
        </div>
      </div>
    </main>
  )
}
