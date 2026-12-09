import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ALL_SHOTS, KINDS, type Kind, type Shot } from '@/lib/shots'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* The playground: an infinite canvas of shots you can pan in every
   direction. Drag (or scroll, or use the arrow keys) and it glides on with
   momentum; leave it and it drifts by itself. The wall is one tile of
   staggered columns repeated forever: every card is placed with a wrap, so
   it never runs out and never shows a seam. Cards come into focus from a
   blur; the wall shrinks back a touch while it moves fast. Click a card to
   see it large. */

const RATIOS = [1.25, 0.75, 1, 1.333, 0.7, 1.15, 0.8]   // height / width
const mod = (a: number, n: number) => ((a % n) + n) % n

type Item = { shot: Shot; x: number; y: number; w: number; h: number }
type Layout = { items: Item[]; tw: number; th: number; w: number }

/* one tile: staggered columns, each stretched to the same height so tiles meet without a seam */
function layout(pool: Shot[], vw: number): Layout {
  const phone = vw < 640
  const w = phone ? 150 : vw < 1200 ? 230 : 270
  const g = phone ? 14 : 26
  const cols = phone ? 6 : 8
  let list = [...pool]
  while (list.length < cols * 4) list = [...list, ...pool]
  const colItems: { shot: Shot; h: number }[][] = Array.from({ length: cols }, () => [])
  const sums: number[] = Array(cols).fill(0)
  list.forEach((shot, i) => {
    const c = sums.indexOf(Math.min(...sums))
    const h = Math.round(w * RATIOS[(i * 5 + c) % RATIOS.length])
    colItems[c].push({ shot, h }); sums[c] += h + g
  })
  const th = Math.max(...sums)
  const items: Item[] = []
  colItems.forEach((col, c) => {
    const extra = (th - sums[c]) / Math.max(1, col.length)
    let y = (c % 2) * th * 0.18 + (c % 3) * 37      // stagger the columns
    col.forEach((it) => { items.push({ shot: it.shot, x: c * (w + g), y, w, h: it.h }); y += it.h + g + extra })
  })
  return { items, tw: cols * (w + g), th, w }
}

function Lightbox({ shot, onClose, onStep }: { shot: Shot | null; onClose: () => void; onStep: (d: number) => void }) {
  React.useEffect(() => {
    if (!shot) return
    const k = (e: KeyboardEvent) => { e.stopPropagation(); if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onStep(1); if (e.key === 'ArrowLeft') onStep(-1) }
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true)
  }, [shot, onClose, onStep])
  return (
    <AnimatePresence>
      {shot && (
        <motion.div className="fixed inset-0 z-[120] grid place-items-center bg-paper/70 p-4 backdrop-blur-xl md:p-12" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.figure key={shot.src} onClick={(e) => e.stopPropagation()} initial={{ scale: 0.92, filter: 'blur(16px)', opacity: 0 }} animate={{ scale: 1, filter: 'blur(0px)', opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.6, bounce: 0.15 }} className="flex max-h-full max-w-[1200px] flex-col items-center">
            <img src={shot.src} alt="" className="max-h-[78vh] w-auto rounded-[18px] shadow-[0_40px_80px_-30px_rgb(0_0_0/.5)]" />
            <figcaption className="mt-4 flex items-center gap-3 text-[14px]">
              <button type="button" onClick={() => onStep(-1)} className="grid size-9 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)]" aria-label="Previous">←</button>
              <span className="rounded-full bg-card px-4 py-1.5 shadow-[var(--shadow)]"><b className="font-medium">{shot.project}</b> <span className="text-muted">· {shot.kind}</span></span>
              <button type="button" onClick={() => onStep(1)} className="grid size-9 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)]" aria-label="Next">→</button>
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Playground() {
  const [kind, setKind] = React.useState<'All' | Kind>('All')
  const [shown, setShown] = React.useState<'All' | Kind>('All')   // what's on the wall (lags kind while it swaps)
  const [fade, setFade] = React.useState(true)
  const [open, setOpen] = React.useState<Shot | null>(null)
  const [vw, setVw] = React.useState(() => window.innerWidth)
  const stage = React.useRef<HTMLDivElement>(null)
  const nodes = React.useRef<(HTMLDivElement | null)[]>([])
  const cam = React.useRef({ x: 0, y: 0, vx: -0.3, vy: -0.4, drag: false, idle: 0, s: 1 })

  React.useEffect(() => {
    document.title = 'Playground · Aaroh'
    const root = document.documentElement, prev = root.style.overflow
    root.style.overflow = 'hidden'
    const on = () => setVw(window.innerWidth); window.addEventListener('resize', on)
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setFade(false)))
    return () => { root.style.overflow = prev; window.removeEventListener('resize', on); cancelAnimationFrame(t) }
  }, [])

  const pool = React.useMemo(() => (shown === 'All' ? ALL_SHOTS : ALL_SHOTS.filter((s) => s.kind === shown)), [shown])
  const L = React.useMemo(() => layout(pool, vw), [pool, vw])
  /* enough copies of the tile to cover the screen whichever way it wraps */
  const copies = React.useMemo(() => ({ x: Math.ceil(window.innerWidth / L.tw) + 1, y: Math.ceil(window.innerHeight / L.th) + 1 }), [L])
  const placed = React.useMemo(() => {
    const out: (Item & { bx: number; by: number; k: string })[] = []
    for (let cy = 0; cy < copies.y; cy++) for (let cx = 0; cx < copies.x; cx++) L.items.forEach((it, i) => out.push({ ...it, bx: cx * L.tw + it.x, by: cy * L.th + it.y, k: `${cx}-${cy}-${i}` }))
    return out
  }, [L, copies])

  /* the loop: momentum, idle drift, wrap every card into view */
  React.useEffect(() => {
    let raf = 0
    const spanX = copies.x * L.tw, spanY = copies.y * L.th
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tick = () => {
      const c = cam.current
      if (!c.drag) {
        c.vx *= 0.94; c.vy *= 0.94
        c.idle++
        /* after a moment of stillness it drifts on its own */
        if (c.idle > 90 && !reduce) { c.vx += (-0.3 - c.vx) * 0.02; c.vy += (-0.4 - c.vy) * 0.02 }
        c.x += c.vx; c.y += c.vy
      }
      const speed = Math.hypot(c.vx, c.vy)
      c.s += (1 - Math.min(0.07, speed * 0.0035) - c.s) * 0.12
      const cxm = window.innerWidth / 2, cym = window.innerHeight / 2
      for (let i = 0; i < placed.length; i++) {
        const n = nodes.current[i]; if (!n) continue
        const p = placed[i]
        const x = mod(p.bx + c.x + L.w, spanX) - L.w
        const y = mod(p.by + c.y + p.h, spanY) - p.h
        /* the wall scales about the screen's centre while it moves fast */
        const sx = cxm + (x - cxm) * c.s, sy = cym + (y - cym) * c.s
        n.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${c.s.toFixed(4)})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [placed, copies, L])

  /* drag, wheel and keys */
  React.useEffect(() => {
    const el = stage.current!
    let last = { x: 0, y: 0, t: 0 }, moved = 0, id = -1
    const down = (e: PointerEvent) => { id = e.pointerId; el.setPointerCapture(id); cam.current.drag = true; cam.current.vx = cam.current.vy = 0; last = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; el.style.cursor = 'grabbing' }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const c = cam.current, dx = e.clientX - last.x, dy = e.clientY - last.y
      c.x += dx; c.y += dy; c.vx = dx; c.vy = dy; c.idle = 0; moved += Math.abs(dx) + Math.abs(dy)
      last = { x: e.clientX, y: e.clientY, t: performance.now() }
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1; cam.current.drag = false; el.style.cursor = ''
      if (performance.now() - last.t > 80) { cam.current.vx = cam.current.vy = 0 }
      if (moved < 6) {
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n as HTMLElement).dataset?.shot) as HTMLElement | undefined
        if (hit) { sfx('tap'); setOpen(ALL_SHOTS.find((s) => s.src === hit.dataset.shot) ?? null) }
      }
    }
    const wheel = (e: WheelEvent) => { e.preventDefault(); const c = cam.current; c.vx = -e.deltaX * 0.35 + c.vx * 0.5; c.vy = -e.deltaY * 0.35 + c.vy * 0.5; c.idle = 0 }
    const key = (e: KeyboardEvent) => { const c = cam.current, k: Record<string, [number, number]> = { ArrowLeft: [14, 0], ArrowRight: [-14, 0], ArrowUp: [0, 14], ArrowDown: [0, -14] }; const d = k[e.key]; if (d) { e.preventDefault(); c.vx = d[0]; c.vy = d[1]; c.idle = 0 } }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false }); window.addEventListener('keydown', key)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key) }
  }, [])

  /* filters: the wall blurs out, swaps, and comes back into focus */
  const pick = (k: 'All' | Kind) => {
    if (k === kind) return
    sfx('tick'); setKind(k); setFade(true)
    window.setTimeout(() => { setShown(k); cam.current.vx = 0; cam.current.vy = 0; requestAnimationFrame(() => requestAnimationFrame(() => setFade(false))) }, 320)
  }
  const step = React.useCallback((d: number) => setOpen((s) => { if (!s) return s; const i = pool.findIndex((x) => x.src === s.src); return pool[(i + d + pool.length) % pool.length] }), [pool])
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2

  return (
    <main className="fixed inset-0 z-0 overflow-hidden bg-paper">
      <div ref={stage} className="absolute inset-0 cursor-grab touch-none select-none" aria-label="Playground: drag to look around">
        {placed.map((p, i) => {
          /* cards come into focus from the middle out */
          const d = Math.hypot(p.bx - cx, p.by - cy)
          return (
            <div key={`${shown}-${p.k}`} ref={(n) => { nodes.current[i] = n }} className="absolute left-0 top-0 will-change-transform" style={{ width: p.w, height: p.h }}>
              <div data-shot={p.shot.src} className={cn('group relative size-full overflow-hidden rounded-[12px] bg-paper-2 shadow-[0_18px_40px_-22px_rgb(0_0_0/.45)] transition-[opacity,filter,scale] duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:scale-[1.03]', fade ? 'scale-95 opacity-0 blur-[14px]' : 'opacity-100 blur-0')}
                style={{ transitionDelay: fade ? '0ms' : `${Math.min(900, d * 0.45)}ms` }}>
                <img src={p.shot.src} alt="" loading="lazy" decoding="async" draggable={false} className="pointer-events-none size-full object-cover object-top" />
                <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-paper/85 px-2.5 py-0.5 text-[11.5px] text-ink opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100">{p.shot.project}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* soft edges so the wall melts into the screen */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(130%_110%_at_50%_50%,transparent_60%,var(--paper)_100%)]" />

      <div className="absolute inset-x-0 bottom-5 z-10 flex flex-col items-center gap-2.5 px-3 md:bottom-7">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-paper/80 p-1 shadow-[0_20px_40px_-20px_rgb(0_0_0/.35)] backdrop-blur-xl [scrollbar-width:none]">
          {KINDS.map((k) => (
            <button key={k} type="button" onClick={() => pick(k)} className={cn('relative h-9 shrink-0 rounded-full px-4 text-[13.5px] transition-colors', kind === k ? 'text-paper' : 'text-ink-2 hover:text-ink')}>
              {kind === k && <motion.span layoutId="pg-kind" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }} />}
              <span className="relative">{k}<span className="ml-1.5 text-[11px] opacity-60">{k === 'All' ? ALL_SHOTS.length : ALL_SHOTS.filter((s) => s.kind === k).length}</span></span>
            </button>
          ))}
        </div>
        <p className="rounded-full bg-paper/70 px-3 py-1 text-[12px] text-muted backdrop-blur">Drag or scroll to look around · click to open</p>
      </div>
      <div className="pointer-events-none absolute bottom-6 left-6 z-10 hidden lg:block">
        <p className="text-[28px] font-semibold leading-none tracking-[-0.05em]">Play<span className="hl">ground</span></p>
        <p className="mt-1 text-[12.5px] text-muted">Shots, experiments, swipe files</p>
      </div>

      <Lightbox shot={open} onClose={() => setOpen(null)} onStep={step} />
    </main>
  )
}
