import * as React from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { SWIPE, SWIPE_KINDS, type Swipe, type SwipeKind } from '@/lib/swipe'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* Swipe files: an infinite canvas of shots, loops and experiments you can
   pan in every direction. Every card is the same width and as tall as its
   picture. The wall is one tile of columns, wrapped in both directions, with
   exactly one element per item (so it stays light and leaves instantly).
   Drag, scroll or use the arrow keys; it glides on and drifts when left
   alone, and leans into fast moves. Hover a card to focus it; click to lift
   it out of the wall into a viewer you can page through. */

const mod = (a: number, n: number) => ((a % n) + n) % n
type Item = { s: Swipe; i: number; x: number; y: number; w: number; h: number }
type Layout = { items: Item[]; tw: number; th: number }

function layout(pool: Swipe[], vw: number, vh: number): Layout {
  const phone = vw < 640
  const w = phone ? 168 : vw < 1200 ? 250 : 290
  const g = phone ? 14 : 24
  /* enough columns (and rows of content) that the tile is bigger than the screen, so nothing shows twice */
  const cols = Math.max(phone ? 4 : 5, Math.ceil((vw + w) / (w + g)) + 1)
  let list = pool.map((s, i) => ({ s, i }))
  const hOf = (s: Swipe) => Math.round((w * s.h) / s.w)
  while (list.reduce((a, b) => a + hOf(b.s) + g, 0) / cols < vh + 600) list = [...list, ...pool.map((s, i) => ({ s, i }))]
  const colItems: { s: Swipe; i: number; h: number }[][] = Array.from({ length: cols }, () => [])
  const sums: number[] = Array(cols).fill(0)
  list.forEach(({ s, i }) => { const c = sums.indexOf(Math.min(...sums)); const h = hOf(s); colItems[c].push({ s, i, h }); sums[c] += h + g })
  const th = Math.max(...sums)
  const items: Item[] = []
  colItems.forEach((col, c) => {
    const extra = (th - sums[c]) / Math.max(1, col.length)
    let y = (c % 2) * 140 + (c % 3) * 40
    col.forEach((it) => { items.push({ s: it.s, i: it.i, x: c * (w + g), y, w, h: it.h }); y += it.h + g + extra })
  })
  return { items, tw: cols * (w + g), th }
}

/** A card's picture: a looping video (played only while on screen) or an image, fading in from a blur. */
function Media({ s, playing, className, eager }: { s: Swipe; playing: boolean; className?: string; eager?: boolean }) {
  const v = React.useRef<HTMLVideoElement>(null)
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => { const el = v.current; if (!el) return; if (playing) el.play().catch(() => {}); else el.pause() }, [playing])
  const cls = cn('pointer-events-none size-full object-cover transition-[opacity,filter] duration-700', ready ? 'opacity-100 blur-0' : 'opacity-0 blur-md', className)
  return s.video
    ? <video ref={v} src={s.src} poster={s.poster} muted loop playsInline preload={eager ? 'auto' : 'metadata'} onLoadedData={() => setReady(true)} className={cls} />
    : <img src={s.src} alt={s.title} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} onLoad={() => setReady(true)} className={cls} />
}

/** The viewer: the card lifts out of the wall to the middle; arrows, keys, swipe or the strip move between files. */
function Viewer({ list, at, from, onClose, onAt }: { list: Swipe[]; at: number | null; from: DOMRect | null; onClose: () => void; onAt: (i: number) => void }) {
  const [dir, setDir] = React.useState(1)
  const step = React.useCallback((d: number) => { if (at === null) return; setDir(d); sfx('tick'); onAt((at + d + list.length) % list.length) }, [at, list.length, onAt])
  React.useEffect(() => {
    if (at === null) return
    const k = (e: KeyboardEvent) => { e.stopPropagation(); if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true)
  }, [at, onClose, step])
  const s = at === null ? null : list[at]
  const strip = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { strip.current?.querySelector('[data-on="1"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }, [at])
  /* the first frame grows from the card it came from */
  const origin = React.useMemo(() => {
    if (!from) return { scale: 0.9, x: 0, y: 0 }
    return { scale: Math.max(0.15, from.width / Math.min(window.innerWidth * 0.8, 1100)), x: from.left + from.width / 2 - window.innerWidth / 2, y: from.top + from.height / 2 - window.innerHeight / 2 }
  }, [from])
  const first = React.useRef(true)
  React.useEffect(() => { if (at === null) first.current = true }, [at])
  return (
    <AnimatePresence>
      {s && (
        <motion.div className="fixed inset-0 z-[120] flex flex-col bg-paper/80 backdrop-blur-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }} onClick={onClose}>
          <div className="flex items-center justify-between px-5 pt-5 md:px-8 md:pt-6" onClick={(e) => e.stopPropagation()}>
            <p className="text-[14px]"><b className="font-medium">{s.title}</b> <span className="text-muted">· {s.kind}</span></p>
            <div className="flex items-center gap-3">
              <span className="font-medium tabular-nums text-[13px] text-muted">{String(at! + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
              <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)] transition-transform hover:rotate-90">✕</button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div key={s.src} custom={dir}
                drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 90 || Math.abs(i.velocity.x) > 500) step(i.offset.x < 0 ? 1 : -1) }}
                initial={first.current ? { opacity: 0, scale: origin.scale, x: origin.x, y: origin.y, filter: 'blur(6px)' } : { opacity: 0, x: dir * 160, scale: 0.94, filter: 'blur(18px)' }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: dir * -160, scale: 0.94, filter: 'blur(18px)' }}
                transition={{ type: 'spring', duration: 0.6, bounce: 0.12 }}
                onAnimationComplete={() => { first.current = false }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-full cursor-grab overflow-hidden rounded-[18px] shadow-[0_50px_100px_-30px_rgb(0_0_0/.55)] active:cursor-grabbing"
                style={{ aspectRatio: `${s.w} / ${s.h}`, width: `min(92vw, 1100px, calc((100vh - 230px) * ${s.w / s.h}))` }}>
                <Media s={s} playing eager className="object-contain" />
              </motion.div>
            </AnimatePresence>
            {[-1, 1].map((d) => (
              <button key={d} type="button" onClick={(e) => { e.stopPropagation(); step(d) }} aria-label={d < 0 ? 'Previous' : 'Next'}
                className={cn('absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-card text-[18px] text-ink shadow-[var(--shadow)] transition-transform hover:scale-110 md:grid', d < 0 ? 'left-6' : 'right-6')}>{d < 0 ? '←' : '→'}</button>
            ))}
          </div>
          <div ref={strip} className="mx-auto flex max-w-full gap-2 overflow-x-auto px-5 py-4 [scrollbar-width:none]" onClick={(e) => e.stopPropagation()}>
            {list.map((x, k) => (
              <button key={x.src} type="button" data-on={k === at ? '1' : '0'} onClick={() => { setDir(k > at! ? 1 : -1); onAt(k) }}
                className={cn('h-14 shrink-0 overflow-hidden rounded-[8px] transition-[opacity,transform,outline-color] duration-300 outline outline-2 outline-offset-2', k === at ? 'opacity-100 outline-ink' : 'opacity-45 outline-transparent hover:opacity-80')}
                style={{ aspectRatio: `${x.w} / ${x.h}` }}>
                <img src={x.poster ?? x.src} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Playground() {
  const [kind, setKind] = React.useState<'All' | SwipeKind>('All')
  const [shown, setShown] = React.useState<'All' | SwipeKind>('All')
  const [fade, setFade] = React.useState(true)
  const [open, setOpen] = React.useState<{ at: number; from: DOMRect | null } | null>(null)
  const [hot, setHot] = React.useState(-1)
  const [vis, setVis] = React.useState<Set<number>>(new Set())
  const [size, setSize] = React.useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const stage = React.useRef<HTMLDivElement>(null)
  const wall = React.useRef<HTMLDivElement>(null)
  const cursor = React.useRef<HTMLDivElement>(null)
  const nodes = React.useRef<(HTMLDivElement | null)[]>([])
  const cam = React.useRef({ x: 0, y: 0, vx: -0.3, vy: -0.4, drag: false, idle: 0, s: 1, kx: 0, ky: 0, paused: false })

  React.useEffect(() => {
    document.title = 'Swipe files · Aaroh'
    const root = document.documentElement, prev = root.style.overflow
    root.style.overflow = 'hidden'
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', on)
    /* leaving the page: stop drawing at once so the page turn stays smooth */
    const nav = () => { cam.current.paused = true }
    window.addEventListener('aaroh:nav', nav)
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setFade(false)))
    return () => { root.style.overflow = prev; window.removeEventListener('resize', on); window.removeEventListener('aaroh:nav', nav); cancelAnimationFrame(t) }
  }, [])

  const pool = React.useMemo(() => (shown === 'All' ? SWIPE : SWIPE.filter((s) => s.kind === shown)), [shown])
  const L = React.useMemo(() => layout(pool, size.w, size.h), [pool, size])

  /* the loop: momentum, idle drift, lean with speed, wrap every card into view, play what's on screen */
  React.useEffect(() => {
    let raf = 0, n = 0
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tick = () => {
      const c = cam.current
      if (c.paused) return
      if (!c.drag) {
        c.vx *= 0.94; c.vy *= 0.94; c.idle++
        if (c.idle > 90 && !reduce) { c.vx += (-0.3 - c.vx) * 0.02; c.vy += (-0.4 - c.vy) * 0.02 }
        c.x += c.vx; c.y += c.vy
      }
      const speed = Math.hypot(c.vx, c.vy)
      c.s += (1 - Math.min(0.08, speed * 0.004) - c.s) * 0.12
      /* lean into the move: a little shear and stretch along the direction of travel */
      c.kx += (Math.max(-6, Math.min(6, c.vx * 0.12)) - c.kx) * 0.15
      c.ky += (Math.max(-6, Math.min(6, c.vy * 0.12)) - c.ky) * 0.15
      if (wall.current) wall.current.style.transform = `scale(${c.s.toFixed(4)}) skew(${(-c.kx * 0.6).toFixed(2)}deg, ${(-c.ky * 0.3).toFixed(2)}deg)`
      const W = window.innerWidth, H = window.innerHeight
      const seen = n++ % 12 === 0 ? new Set<number>() : null
      for (let i = 0; i < L.items.length; i++) {
        const el = nodes.current[i]; if (!el) continue
        const p = L.items[i]
        const x = mod(p.x + c.x + p.w, L.tw) - p.w
        const y = mod(p.y + c.y + p.h, L.th) - p.h
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
        if (seen && x < W && x + p.w > 0 && y < H && y + p.h > 0) seen.add(i)
      }
      if (seen) setVis((old) => (old.size === seen.size && [...seen].every((k) => old.has(k)) ? old : seen))
      raf = requestAnimationFrame(tick)
    }
    cam.current.paused = false
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [L])

  /* drag, wheel, keys, and the follow cursor */
  React.useEffect(() => {
    const el = stage.current!
    let last = { x: 0, y: 0, t: 0 }, moved = 0, id = -1
    const label = (t: string) => { const c = cursor.current; if (c && c.dataset.t !== t) { c.dataset.t = t; (c.firstChild as HTMLElement).textContent = t } }
    const down = (e: PointerEvent) => { id = e.pointerId; el.setPointerCapture(id); cam.current.drag = true; cam.current.vx = cam.current.vy = 0; last = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; cursor.current?.classList.add('is-down') }
    const move = (e: PointerEvent) => {
      if (cursor.current) cursor.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      if (e.pointerId !== id) { label((e.target as Element).closest?.('[data-card]') ? 'View' : 'Drag'); return }
      const c = cam.current, dx = e.clientX - last.x, dy = e.clientY - last.y
      c.x += dx; c.y += dy; c.vx = dx; c.vy = dy; c.idle = 0; moved += Math.abs(dx) + Math.abs(dy)
      last = { x: e.clientX, y: e.clientY, t: performance.now() }
      if (moved > 6) label('Drag')
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1; cam.current.drag = false; cursor.current?.classList.remove('is-down')
      if (performance.now() - last.t > 80) { cam.current.vx = cam.current.vy = 0 }
      if (moved < 6) {
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n as HTMLElement).dataset?.card) as HTMLElement | undefined
        if (hit) { sfx('tap'); setOpen({ at: Number(hit.dataset.card), from: hit.getBoundingClientRect() }) }
      }
    }
    const wheel = (e: WheelEvent) => { e.preventDefault(); const c = cam.current; c.vx = -e.deltaX * 0.35 + c.vx * 0.5; c.vy = -e.deltaY * 0.35 + c.vy * 0.5; c.idle = 0 }
    const key = (e: KeyboardEvent) => { const c = cam.current, k: Record<string, [number, number]> = { ArrowLeft: [14, 0], ArrowRight: [-14, 0], ArrowUp: [0, 14], ArrowDown: [0, -14] }; const d = k[e.key]; if (d) { e.preventDefault(); c.vx = d[0]; c.vy = d[1]; c.idle = 0 } }
    const enter = () => cursor.current?.classList.add('is-on'), leave = () => cursor.current?.classList.remove('is-on')
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave)
    el.addEventListener('wheel', wheel, { passive: false }); window.addEventListener('keydown', key)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave); el.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key) }
  }, [])

  /* filters: the wall blurs out, swaps, and comes back into focus */
  const pick = (k: 'All' | SwipeKind) => {
    if (k === kind) return
    sfx('tick'); setKind(k); setFade(true)
    window.setTimeout(() => { setShown(k); cam.current.vx = 0; cam.current.vy = 0; requestAnimationFrame(() => requestAnimationFrame(() => setFade(false))) }, 320)
  }
  const cx = size.w / 2, cy = size.h / 2
  const count = (k: 'All' | SwipeKind) => (k === 'All' ? SWIPE.length : SWIPE.filter((s) => s.kind === k).length)

  return (
    <main className="fixed inset-0 z-0 overflow-hidden bg-paper">
      <div ref={stage} className="absolute inset-0 cursor-none touch-none select-none" aria-label="Swipe files: drag to look around">
        <div ref={wall} className="absolute inset-0 origin-center will-change-transform">
          {L.items.map((p, i) => {
            const d = Math.hypot(p.x - cx, p.y - cy)
            const on = vis.has(i)
            return (
              <div key={`${shown}-${i}`} ref={(n) => { nodes.current[i] = n }} className="absolute left-0 top-0 will-change-transform" style={{ width: p.w, height: p.h }}
                onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot((h) => (h === i ? -1 : h))}>
                <div data-card={pool.indexOf(p.s)} className={cn('group relative size-full overflow-hidden rounded-[14px] bg-paper-2 shadow-[0_18px_40px_-22px_rgb(0_0_0/.45)] transition-[opacity,filter,scale,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)]',
                  fade ? 'scale-95 opacity-0 blur-[14px]' : 'opacity-100 blur-0', !fade && hot >= 0 && hot !== i && 'opacity-55', hot === i && 'z-[1] scale-[1.045] shadow-[0_40px_70px_-25px_rgb(0_0_0/.55)]')}
                  style={{ transitionDelay: fade ? '0ms' : hot >= 0 ? '0ms' : `${Math.min(900, d * 0.45)}ms` }}>
                  {(on || !p.s.video) && <Media s={p.s} playing={on && vis.has(i)} />}
                  {p.s.video && !on && p.s.poster && <img src={p.s.poster} alt="" loading="lazy" className="pointer-events-none size-full object-cover" />}
                  <span className="pointer-events-none absolute inset-x-2 bottom-2 flex translate-y-2 items-center justify-between gap-2 rounded-full bg-paper/85 px-3 py-1 text-[11.5px] text-ink opacity-0 backdrop-blur transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <span className="truncate font-medium">{p.s.title}</span><span className="shrink-0 text-muted">{p.s.kind}</span>
                  </span>
                  {p.s.video && <span className="pointer-events-none absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-paper/80 text-[9px] text-ink backdrop-blur">▶</span>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* the follow cursor: Drag on the wall, View on a card */}
      <div ref={cursor} aria-hidden="true" className="pg-cursor pointer-events-none fixed left-0 top-0 z-[110] hidden md:block"><span>Drag</span></div>

      {/* soft edges so the wall melts into the screen */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(130%_110%_at_50%_50%,transparent_62%,var(--paper)_100%)]" />

      <div className="absolute inset-x-0 bottom-5 z-10 flex flex-col items-center gap-2.5 px-3 md:bottom-7">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-paper/80 p-1 shadow-[0_20px_40px_-20px_rgb(0_0_0/.35)] backdrop-blur-xl [scrollbar-width:none]">
          {SWIPE_KINDS.map((k) => (
            <button key={k} type="button" onClick={() => pick(k)} className={cn('relative h-9 shrink-0 rounded-full px-4 text-[13.5px] transition-colors', kind === k ? 'text-paper' : 'text-ink-2 hover:text-ink')}>
              {kind === k && <motion.span layoutId="pg-kind" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }} />}
              <span className="relative">{k}<span className="ml-1.5 text-[11px] opacity-60">{count(k)}</span></span>
            </button>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-6 left-6 z-10 hidden lg:block">
        <p className="text-[28px] font-semibold leading-none tracking-[-0.05em]">Swipe <span className="hl">files</span></p>
      </div>

      {createPortal(<Viewer list={pool} at={open?.at ?? null} from={open?.from ?? null} onClose={() => setOpen(null)} onAt={(k) => setOpen({ at: k, from: null })} />, document.body)}
    </main>
  )
}
