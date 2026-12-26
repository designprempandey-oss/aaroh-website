import * as React from 'react'
import { motion, AnimatePresence, useAnimationControls } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { GameController03Icon } from '@hugeicons/core-free-icons'
import { Rail, SectionHead, AButton, Logo, spring } from '@/components/primitives'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { modal, D, EASE_OUT } from '@/lib/motion'

/**
 * "Fix this landing page" — six things are broken on a generic AI-startup
 * site. Drag each into its slot (or click it) before the clock runs away.
 * Positions are in % of a 640×400 canvas so it scales on any screen.
 */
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
    case 'title': return <p className={cn('flex h-full items-center justify-center text-center font-semibold leading-none tracking-[-0.05em]', fixed ? 'text-[clamp(14px,2.6vw,26px)] text-ink' : 'font-serif text-[clamp(13px,2.2vw,22px)] italic text-[#7b5cff]')}>{fixed ? <span>Look like the <span className="hl">leader.</span></span> : '10x your synergy with AI!!'}</p>
    case 'sub': return <div className="flex h-full items-center justify-center gap-[3%]"><span className={cn('h-[70%] w-[46%] rounded-full', fixed ? 'bg-line-2' : 'bg-[#ffd1f0]')} /><span className={cn('h-[70%] w-[32%] rounded-full', fixed ? 'bg-line-2' : 'bg-[#ffd1f0]')} /></div>
    case 'cta': return <div className={cn('grid h-full place-items-center rounded-[10px] text-[clamp(8px,1.2vw,12px)] font-medium', fixed ? 'bg-orange text-white' : 'bg-[#e5e5e5] text-[#a3a3a3]')}>{fixed ? 'Book a call' : 'Click here'}</div>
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
        if (near) onFix(); else { sfx('error'); ctl.start({ x: 0, y: 0 }, spring) }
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
export function Game() {
  const [burst, setBurst] = React.useState(0)
  const [fixed, setFixed] = React.useState<Record<string, boolean>>({})
  const [start, setStart] = React.useState<number | null>(null)
  const [now, setNow] = React.useState(0)
  const [best, setBest] = React.useState<number | null>(() => { try { const b = localStorage.getItem('aaroh-best'); return b ? +b : null } catch { return null } })
  const area = React.useRef<HTMLDivElement>(null)
  const count = Object.values(fixed).filter(Boolean).length
  const done = count === PIECES.length
  const time = start ? ((done ? now : performance.now()) - start) / 1000 : 0

  React.useEffect(() => {
    if (!start || done) return
    let raf = 0; const loop = () => { setNow(performance.now()); raf = requestAnimationFrame(loop) }; raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [start, done])

  const fix = (id: string) => {
    if (fixed[id]) return
    const s = start ?? performance.now(); if (!start) setStart(s)
    const next = { ...fixed, [id]: true }
    setFixed(next); setNow(performance.now())
    if (Object.values(next).filter(Boolean).length === PIECES.length) {
      sfx('achievement'); setBurst((b) => b + 1); const t = (performance.now() - s) / 1000
      if (!best || t < best) { setBest(t); try { localStorage.setItem('aaroh-best', String(t)) } catch { /* ignore */ } }
    } else sfx('check')
  }
  const reset = () => { setFixed({}); setStart(null); setNow(0); sfx('refresh') }
  const generic = 100 - Math.round((count / PIECES.length) * 100)

  return (
    <Rail id="play" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label="Take a break" icon={<HugeiconsIcon icon={GameController03Icon} size={16} />} title={['Fix this landing page', 'in ten seconds.']} sub="Six things are wrong with this very generic AI startup. Put each one back where it belongs." />

      <div className="mt-14 grid items-start gap-6 lg:grid-cols-[1fr_260px]">
        {/* browser */}
        <div className="overflow-hidden rounded-[18px] border border-line bg-card shadow-[var(--shadow-lg)]">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            {[0, 1, 2].map((k) => <span key={k} className="size-2.5 rounded-full bg-line-2" />)}
            <span className="ml-3 flex h-6 flex-1 items-center rounded-full bg-paper px-3 text-[12px] text-muted">yourstartup.ai</span>
          </div>
          <div ref={area} className="relative aspect-[16/10] w-full select-none bg-card">
            {/* ghost slots */}
            {PIECES.map((p) => !fixed[p.id] && (
              <span key={p.id} className="absolute rounded-[8px] border border-dashed border-line-2" style={{ left: `${p.slot[0]}%`, top: `${p.slot[1]}%`, width: `${p.slot[2]}%`, height: `${p.slot[3]}%` }} />
            ))}
            {PIECES.map((p) => <Block key={p.id} p={p} fixed={!!fixed[p.id]} onFix={() => fix(p.id)} area={area} />)}
            <Confetti run={burst} />
            <AnimatePresence>
              {done && (
                <motion.div initial={modal.initial} animate={{ ...modal.animate, transition: { duration: D.fast, ease: EASE_OUT, delay: 0.5 } }} exit={modal.exit} className="glass absolute left-1/2 top-1/2 z-30 w-[min(86%,360px)] -translate-x-1/2 -translate-y-1/2 rounded-[20px] p-6 text-center">
                  <p className="text-[15px] text-muted">Fixed in</p>
                  <p className="text-[44px] font-semibold tabular-nums tracking-[-0.05em]">{time.toFixed(1)}<span className="text-[24px] text-muted">s</span></p>
                  <p className="mt-1 text-[14.5px] text-muted">That was six blocks. We do this for your whole product, with research behind every move.</p>
                  <div className="mt-5 flex justify-center"><AButton kind="call-small" /></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* scoreboard */}
        <aside className="flex flex-col gap-3">
          <div className="rounded-[18px] border border-line bg-card p-5 shadow-[var(--shadow)]">
            <p className="text-[13px] text-muted">Time</p>
            <p className="text-[40px] font-semibold tabular-nums leading-none tracking-[-0.05em]">{time.toFixed(1)}<span className="text-[20px] text-muted">s</span></p>
            <p className="mt-3 text-[13px] text-muted">Best: <span className="tabular-nums text-ink">{best ? `${best.toFixed(1)}s` : '—'}</span></p>
          </div>
          <div className="rounded-[18px] border border-line bg-card p-5 shadow-[var(--shadow)]">
            <div className="flex items-baseline justify-between"><p className="text-[13px] text-muted">Generic-o-meter</p><p className="text-[13px] tabular-nums text-ink">{generic}%</p></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper-2"><motion.div className="h-full rounded-full bg-orange" animate={{ width: `${generic}%` }} transition={spring} /></div>
            <ul className="mt-4 flex flex-col gap-1.5">
              {PIECES.map((p) => (
                <li key={p.id} className="flex items-center gap-2 text-[13.5px]">
                  <motion.span animate={{ scale: fixed[p.id] ? [1, 1.3, 1] : 1, backgroundColor: fixed[p.id] ? 'var(--orange)' : 'var(--paper-2)' }} className="grid size-4 place-items-center rounded-full text-white">
                    {fixed[p.id] && <svg viewBox="0 0 16 16" width="10" height="10"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  </motion.span>
                  <span className={fixed[p.id] ? 'text-muted line-through decoration-line-2' : 'text-ink-2'}>{p.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={reset} className="h-11 rounded-full border border-line bg-card text-[14.5px] font-medium text-ink transition-colors hover:border-line-2">Mess it up again</button>
        </aside>
      </div>
    </Rail>
  )
}
