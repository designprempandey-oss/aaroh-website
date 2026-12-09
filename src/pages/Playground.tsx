import * as React from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue, type MotionValue } from 'motion/react'
import { ALL_SHOTS, KINDS, type Kind, type Shot } from '@/lib/shots'
import { Footer } from '@/sections/Closing'
import { cn } from '@/lib/utils'

/* The playground: an endless wall of shots, experiments and swipe files.
   Columns drift at their own speeds as you scroll, every shot comes into
   focus from a blur, and it never runs out: more is laid down as you near
   the bottom. Filter by kind; click a shot to see it large. */

const ASPECTS = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-square', 'aspect-[3/4]', 'aspect-[16/11]', 'aspect-[5/6]']
const RATIO = [1.25, 0.75, 1, 1.333, 0.6875, 1.2]
const SPEED = [0.06, -0.05, 0.1, -0.02, 0.08, -0.07]

type Tile = { shot: Shot; a: number; key: string }

/* a stable shuffle per batch, so the wall looks random but doesn't jump around */
function shuffled<T>(list: T[], seed: number) {
  const out = [...list]; let s = seed * 9301 + 49297
  for (let i = out.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}

function useCols() {
  const get = () => (window.innerWidth < 640 ? 2 : window.innerWidth < 1024 ? 3 : window.innerWidth < 1500 ? 4 : 5)
  const [n, setN] = React.useState(get)
  React.useEffect(() => { const on = () => setN(get()); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on) }, [])
  return n
}

function TileView({ t, i, onOpen }: { t: Tile; i: number; onOpen: (t: Tile) => void }) {
  const [hover, setHover] = React.useState(false)
  return (
    <motion.button type="button" onClick={() => onOpen(t)} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
      initial={{ opacity: 0, filter: 'blur(18px)', y: 40, scale: 0.96 }} whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -4% 0px' }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: (i % 4) * 0.06 }}
      className={cn('group relative block w-full overflow-hidden rounded-[16px] bg-paper-2 text-left', ASPECTS[t.a])}>
      <motion.img src={t.shot.src} alt={`${t.shot.project}: ${t.shot.kind}`} loading="lazy" decoding="async" draggable={false}
        animate={{ scale: hover ? 1.06 : 1 }} transition={{ type: 'spring', duration: 0.9, bounce: 0.1 }}
        className="absolute inset-0 size-full object-cover object-top" />
      <AnimatePresence>
        {hover && (
          <motion.span initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }}
            className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-paper/85 px-3 py-1 text-[12.5px] text-ink backdrop-blur">
            <b className="font-medium">{t.shot.project}</b><span className="text-muted">{t.shot.kind}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

function Column({ tiles, speed, scroll, paused, onOpen }: { tiles: Tile[]; speed: number; scroll: MotionValue<number>; paused: boolean; onOpen: (t: Tile) => void }) {
  const y = useTransform(scroll, (v) => (paused ? 0 : -v * speed))
  const sy = useSpring(y, { stiffness: 80, damping: 22, mass: 0.6 })
  return (
    <motion.div style={{ y: sy }} className="flex flex-col gap-3 md:gap-4">
      {tiles.map((t, i) => <TileView key={t.key} t={t} i={i} onOpen={onOpen} />)}
    </motion.div>
  )
}

function Lightbox({ t, onClose, onStep }: { t: Tile | null; onClose: () => void; onStep: (d: number) => void }) {
  React.useEffect(() => {
    if (!t) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onStep(1); if (e.key === 'ArrowLeft') onStep(-1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [t, onClose, onStep])
  return (
    <AnimatePresence>
      {t && (
        <motion.div className="fixed inset-0 z-[120] grid place-items-center bg-paper/70 p-4 backdrop-blur-xl md:p-12" onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.figure key={t.key} onClick={(e) => e.stopPropagation()} initial={{ scale: 0.92, filter: 'blur(16px)', opacity: 0 }} animate={{ scale: 1, filter: 'blur(0px)', opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.6, bounce: 0.15 }} className="flex max-h-full max-w-[1200px] flex-col items-center">
            <img src={t.shot.src} alt="" className="max-h-[78vh] w-auto rounded-[18px] shadow-[0_40px_80px_-30px_rgb(0_0_0/.5)]" />
            <figcaption className="mt-4 flex items-center gap-3 text-[14px]">
              <button type="button" onClick={() => onStep(-1)} className="grid size-9 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)]" aria-label="Previous">←</button>
              <span className="rounded-full bg-card px-4 py-1.5 shadow-[var(--shadow)]"><b className="font-medium">{t.shot.project}</b> <span className="text-muted">· {t.shot.kind}</span></span>
              <button type="button" onClick={() => onStep(1)} className="grid size-9 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)]" aria-label="Next">→</button>
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Playground() {
  React.useEffect(() => { document.title = 'Playground · Aaroh' }, [])
  const [kind, setKind] = React.useState<'All' | Kind>('All')
  const [batches, setBatches] = React.useState(3)
  const [paused, setPaused] = React.useState(false)
  const [open, setOpen] = React.useState<Tile | null>(null)
  const cols = useCols()
  const { scrollY } = useScroll()
  const still = useMotionValue(0)

  const pool = React.useMemo(() => (kind === 'All' ? ALL_SHOTS : ALL_SHOTS.filter((s) => s.kind === kind)), [kind])
  /* batch after batch of the pool, each shuffled its own way */
  const tiles = React.useMemo(() => {
    const out: Tile[] = []
    for (let b = 0; b < batches; b++) shuffled(pool, b + 1 + kind.length).forEach((shot, i) => out.push({ shot, a: (i * 7 + b * 3) % ASPECTS.length, key: `${b}-${i}-${shot.src}` }))
    return out
  }, [pool, batches, kind])
  /* lay each tile into the shortest column */
  const columns = React.useMemo(() => {
    const c: Tile[][] = Array.from({ length: cols }, () => []), h = Array(cols).fill(0)
    tiles.forEach((t) => { const k = h.indexOf(Math.min(...h)); c[k].push(t); h[k] += RATIO[t.a] })
    return c
  }, [tiles, cols])

  /* never run out: lay down another batch as the bottom comes near */
  const end = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) setBatches((b) => Math.min(b + 2, 60)) }, { rootMargin: '1600px 0px' })
    if (end.current) io.observe(end.current)
    return () => io.disconnect()
  }, [batches, kind])
  const pick = (k: 'All' | Kind) => { setKind(k); setBatches(3); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const step = React.useCallback((d: number) => setOpen((t) => { if (!t) return t; const i = tiles.findIndex((x) => x.key === t.key); return tiles[(i + d + tiles.length) % tiles.length] }), [tiles])

  return (
    <main className="pt-[88px]">
      <header className="sticky top-[76px] z-30 px-4 md:px-8">
        <div className="mx-auto flex max-w-[1800px] flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
          <motion.h1 initial={{ opacity: 0, filter: 'blur(10px)', y: 12 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ duration: 0.8 }}
            className="text-[clamp(34px,4vw,56px)] font-semibold leading-none tracking-[-0.055em]">Play<span className="hl">ground</span></motion.h1>
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-line bg-paper/80 p-1 backdrop-blur-md">
            {KINDS.map((k) => (
              <button key={k} type="button" onClick={() => pick(k)} className={cn('relative h-9 rounded-full px-4 text-[13.5px] transition-colors', kind === k ? 'text-paper' : 'text-ink-2 hover:text-ink')}>
                {kind === k && <motion.span layoutId="pg-kind" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }} />}
                <span className="relative">{k}<span className="ml-1.5 text-[11px] opacity-60">{k === 'All' ? ALL_SHOTS.length : ALL_SHOTS.filter((s) => s.kind === k).length}</span></span>
              </button>
            ))}
            <button type="button" onClick={() => setPaused((p) => !p)} className="h-9 rounded-full px-3 text-[13px] text-muted hover:text-ink" aria-pressed={paused}>{paused ? '▶ Motion' : '❚❚ Pause motion'}</button>
          </div>
        </div>
      </header>
      <p className="mx-auto max-w-[1800px] px-4 pb-6 text-[15px] text-muted md:px-8">Shots, experiments and swipe files from the studio. Scroll forever.</p>

      <AnimatePresence mode="wait">
        <motion.div key={kind + cols} initial={{ opacity: 0, filter: 'blur(12px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(12px)' }} transition={{ duration: 0.4 }}
          className={cn('mx-auto grid max-w-[1800px] gap-3 px-4 md:gap-4 md:px-8', paused && 'reel-paused')} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {columns.map((c, i) => <Column key={i} tiles={c} speed={SPEED[i % SPEED.length]} scroll={paused ? still : scrollY} paused={paused} onOpen={setOpen} />)}
        </motion.div>
      </AnimatePresence>
      <div ref={end} className="h-px" />
      <div className="h-[30vh]" />
      <Lightbox t={open} onClose={() => setOpen(null)} onStep={step} />
      {batches >= 60 && <Footer />}
    </main>
  )
}
