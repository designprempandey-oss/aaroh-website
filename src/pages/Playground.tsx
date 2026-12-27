import * as React from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { SWIPE, SWIPE_KINDS, type Swipe, type SwipeKind } from '@/lib/swipe'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { backdrop, EASE_OUT, D, PRESS, TURN, UI } from '@/lib/motion'

/* Playground: an infinite canvas of shots, loops and experiments you can
   pan in every direction. Every card is the same width and as tall as its
   picture. The wall is one tile of columns, wrapped in both directions, with
   exactly one element per item (so it stays light and leaves instantly).
   Drag, scroll or use the arrow keys; it glides on and drifts when left
   alone, and leans into fast moves. Hover a card to focus it; click to lift
   it out of the wall into a viewer you can page through. */

const mod = (a: number, n: number) => ((a % n) + n) % n
type Item = { s: Swipe; i: number; x: number; y: number; w: number; h: number; ch: number }
type Layout = { items: Item[]; tw: number; th: number }

/* the wall shows light copies: small stills and the 360p loops; the viewer loads the full files */
const thumb = (u: string) => u.replace(/\.jpg$/, '.t.jpg')
const lite = (s: Swipe): Swipe => ({ ...s, src: s.video ? s.src.replace(/\.mp4$/, '.r.mp4') : thumb(s.src), poster: s.poster && thumb(s.poster) })

/* the sphere we stand inside: very big, so the wall only bends gently round you; the camera distance */
/* a true sphere (depth 1), so every frame sits flat on the surface and the gaps stay exactly even, even at the edges */
const radius = (vw: number, vh: number) => Math.max(vw, vh) * 1.35
const DEPTH = 1
const P = 1000

/** a small seeded random, so the order is shuffled but the same on every visit */
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

function layout(pool: Swipe[], vw: number, vh: number): Layout {
  const phone = vw < 640
  const w = phone ? 138 : vw < 1200 ? 188 : 220
  const g = phone ? 10 : 16
  const r = rng(11 + pool.length * 7)
  /* the tile covers more than the screen (plus the bend), so nothing shows twice */
  const spanX = vw * 1.25 + w * 2, spanY = vh * 1.25 + w * 2
  const cols = Math.max(5, Math.ceil(spanX / (w + g)))
  /* each repeat of the pool is shuffled afresh, so copies of a file land far apart */
  const shuffle = () => pool.map((s, i) => ({ s, i, k: r() })).sort((p, q) => p.k - q.k)
  const order = shuffle()
  const hOf = (s: Swipe) => Math.round((w * s.h) / s.w)
  let list = order
  while (list.reduce((t, b) => t + hOf(b.s) + g, 0) / cols < spanY) list = [...list, ...shuffle()]
  const colItems: { s: Swipe; i: number; h: number }[][] = Array.from({ length: cols }, () => [])
  const sums: number[] = Array(cols).fill(0)
  list.forEach(({ s, i }) => { const c = sums.indexOf(Math.min(...sums)); const h = hOf(s); colItems[c].push({ s, i, h }); sums[c] += h + g })
  const th = Math.max(...sums)
  const items: Item[] = []
  /* every column wraps on its own length, so the gap is exactly the same between every pair of frames */
  colItems.forEach((col, c) => {
    let y = r() * sums[c]
    col.forEach((it) => { items.push({ s: it.s, i: it.i, x: c * (w + g), y, w, h: it.h, ch: sums[c] }); y += it.h + g })
  })
  return { items, tw: cols * (w + g), th }
}

/** A card's picture: a looping video (played only while on screen) or an image, fading in from a blur. */
function Media({ s, playing, className, eager }: { s: Swipe; playing: boolean; className?: string; eager?: boolean }) {
  const v = React.useRef<HTMLVideoElement>(null)
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => { const el = v.current; if (!el) return; if (playing) el.play().catch(() => {}); else el.pause() }, [playing])
  const cls = cn('pointer-events-none size-full object-cover transition-[opacity,filter] duration-300', ready ? 'opacity-100 blur-0' : 'opacity-0 blur-sm', className)
  return s.video
    ? <video ref={v} src={s.src} poster={s.poster} muted loop playsInline preload={eager ? 'auto' : 'metadata'} onLoadedData={() => setReady(true)} className={cls} />
    : <img src={s.src} alt={s.title} loading="eager" decoding="async" draggable={false} onLoad={() => setReady(true)} className={cls} />
}

/** The viewer: the card lifts out of the wall to the middle; arrows, keys, swipe or the strip move between files. */
function Viewer({ list, at, from, onClose, onAt }: { list: Swipe[]; at: number | null; from: DOMRect | null; onClose: () => void; onAt: (i: number) => void }) {
  const [dir, setDir] = React.useState(1)
  const step = React.useCallback((d: number) => { if (at === null) return; setDir(d); sfx(d < 0 ? 'back' : 'forward'); onAt((at + d + list.length) % list.length) }, [at, list.length, onAt])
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
        <motion.div className="fixed inset-0 z-[120] flex flex-col bg-paper/80 backdrop-blur-2xl" {...backdrop} onClick={onClose}>
          <div className="flex items-center justify-between px-5 pt-5 md:px-8 md:pt-6" onClick={(e) => e.stopPropagation()}>
            <p className="text-[14px]"><b className="font-medium">{s.title}</b> <span className="text-muted">· {s.kind}</span></p>
            <div className="flex items-center gap-3">
              <span className="font-medium tabular-nums text-[13px] text-muted">{String(at! + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
              <motion.button type="button" data-sound="none" onClick={onClose} aria-label="Close" whileHover={{ rotate: 90 }} whileTap={{ scale: 0.9 }} transition={TURN} className="grid size-10 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)] transition-colors duration-150 hover:bg-card-2">✕</motion.button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div key={s.src} custom={dir}
                drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 90 || Math.abs(i.velocity.x) > 500) step(i.offset.x < 0 ? 1 : -1) }}
                initial={first.current ? { opacity: 0, scale: origin.scale, x: origin.x, y: origin.y } : { opacity: 0, x: dir * 48, scale: 0.98, filter: 'blur(3px)' }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0, filter: 'blur(0px)', transition: { duration: first.current ? D.slow : D.fast, ease: EASE_OUT } }}
                exit={{ opacity: 0, x: dir * -48, scale: 0.98, filter: 'blur(3px)', transition: { duration: D.quick, ease: EASE_OUT } }}
                onAnimationComplete={() => { first.current = false }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-full cursor-grab overflow-hidden rounded-[18px] shadow-[0_50px_100px_-30px_rgb(0_0_0/.55)] active:cursor-grabbing"
                style={{ aspectRatio: `${s.w} / ${s.h}`, width: `min(92vw, 1100px, calc((100vh - 230px) * ${s.w / s.h}))` }}>
                <Media s={s} playing eager className="object-contain" />
              </motion.div>
            </AnimatePresence>
            {[-1, 1].map((d) => (
              <motion.button key={d} type="button" data-sound="none" onClick={(e) => { e.stopPropagation(); step(d) }} aria-label={d < 0 ? 'Previous' : 'Next'}
                whileHover={{ x: d * 3 }} whileTap={{ scale: 0.9 }} transition={PRESS}
                className={cn('absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-card text-[18px] text-ink shadow-[var(--shadow)] transition-colors duration-150 hover:bg-card-2 md:grid', d < 0 ? 'left-6' : 'right-6')}>{d < 0 ? '←' : '→'}</motion.button>
            ))}
          </div>
          <div ref={strip} className="mx-auto flex max-w-full gap-2 overflow-x-auto px-5 py-4 [scrollbar-width:none]" onClick={(e) => e.stopPropagation()}>
            {list.map((x, k) => (
              <button key={x.src} type="button" data-sound="select" data-on={k === at ? '1' : '0'} onClick={() => { setDir(k > at! ? 1 : -1); onAt(k) }}
                className={cn('press h-14 shrink-0 overflow-hidden rounded-[8px] outline outline-2 outline-offset-2 transition-[opacity,outline-color,transform] duration-150 ease-[var(--ease-ui)]', k === at ? 'opacity-100 outline-ink' : 'opacity-45 outline-transparent hover:opacity-80')}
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
  const [vis, setVis] = React.useState<Set<number>>(new Set())
  const [size, setSize] = React.useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const stage = React.useRef<HTMLDivElement>(null)
  const wall = React.useRef<HTMLDivElement>(null)
  const nodes = React.useRef<(HTMLDivElement | null)[]>([])
  const cam = React.useRef({ x: 0, y: 0, vx: -0.7, vy: -0.9, drag: false, idle: 0, s: 1, kx: 0, ky: 0, paused: false })

  React.useEffect(() => {
    document.title = 'Playground · Aaroh'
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
        if (c.idle > 90 && !reduce) { c.vx += (-0.7 - c.vx) * 0.02; c.vy += (-0.9 - c.vy) * 0.02 }
        c.x += c.vx; c.y += c.vy
      }
      const speed = Math.hypot(c.vx, c.vy)
      c.s += (1 - Math.min(0.05, speed * 0.003) - c.s) * 0.12
      /* the inside of a sphere: you stand in the middle, the wall wraps round you and its edges come
         towards you; it closes in a little more while it moves */
      c.kx += (Math.min(1, speed / 30) - c.kx) * 0.08
      if (wall.current) wall.current.style.transform = `scale(${c.s.toFixed(4)})`
      const W = window.innerWidth, H = window.innerHeight
      const R = radius(W, H) / (reduce ? 1 : 1 + c.kx * 0.18)
      const ox = W / 2 - L.tw / 2
      const seen = n++ % 12 === 0 ? new Set<number>() : null
      for (let i = 0; i < L.items.length; i++) {
        const el = nodes.current[i]; if (!el) continue
        const p = L.items[i]
        const x = mod(p.x + c.x - ox, L.tw) + ox
        const oy = H / 2 - p.ch / 2, y = mod(p.y + c.y - oy, p.ch) + oy
        const lon = (x + p.w / 2 - W / 2) / R, lat = (y + p.h / 2 - H / 2) / R
        if (Math.abs(lon) > 1.2 || Math.abs(lat) > 1.2) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue }
        if (el.style.visibility) el.style.visibility = ''
        const X = R * Math.sin(lon), Y = R * Math.sin(lat), Z = R * DEPTH * (2 - Math.cos(lon) - Math.cos(lat))
        el.style.transform = `translate3d(${(W / 2 + X - p.w / 2).toFixed(1)}px, ${(H / 2 + Y - p.h / 2).toFixed(1)}px, ${Z.toFixed(1)}px) rotateY(${(-lon * 57.3).toFixed(2)}deg) rotateX(${(lat * 57.3).toFixed(2)}deg)`
        if (seen) {
          const k = P / (P - Z), sx = W / 2 + X * k, sy = H / 2 + Y * k
          if (Math.abs(sx - W / 2) < W * 0.36 && Math.abs(sy - H / 2) < H * 0.36) seen.add(i)
        }
      }
      if (seen) setVis((old) => (old.size === seen.size && [...seen].every((k) => old.has(k)) ? old : seen))
      raf = requestAnimationFrame(tick)
    }
    cam.current.paused = false
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [L])

  /* drag, wheel and keys */
  React.useEffect(() => {
    const el = stage.current!
    let last = { x: 0, y: 0, t: 0 }, moved = 0, id = -1
    const down = (e: PointerEvent) => { id = e.pointerId; el.setPointerCapture(id); cam.current.drag = true; cam.current.vx = cam.current.vy = 0; last = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0 }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const c = cam.current, dx = e.clientX - last.x, dy = e.clientY - last.y
      c.x += dx; c.y += dy; c.vx = dx; c.vy = dy; c.idle = 0; moved += Math.abs(dx) + Math.abs(dy)
      last = { x: e.clientX, y: e.clientY, t: performance.now() }
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1; cam.current.drag = false
      if (performance.now() - last.t > 80) { cam.current.vx = cam.current.vy = 0 }
      if (moved < 6) {
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n as HTMLElement).dataset?.card) as HTMLElement | undefined
        if (hit) { sfx('look-closer'); setOpen({ at: Number(hit.dataset.card), from: hit.getBoundingClientRect() }) }
      }
    }
    /* hover: the picture drifts a little against the pointer inside its frame, eased by a CSS transition */
    let pz: HTMLElement | null = null
    const look = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const card = (e.target as HTMLElement).closest?.('[data-card]') as HTMLElement | null
      const next = card?.querySelector('[data-pz]') as HTMLElement | null
      if (pz && pz !== next) pz.style.transform = ''
      pz = next
      if (!card || !pz || cam.current.drag) return
      const r = card.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5
      pz.style.transform = `scale(1.09) translate(${(-dx * 7).toFixed(2)}%, ${(-dy * 7).toFixed(2)}%)`
    }
    const out = () => { if (pz) pz.style.transform = ''; pz = null }
    el.addEventListener('pointermove', look); el.addEventListener('pointerleave', out)
    const wheel = (e: WheelEvent) => { e.preventDefault(); const c = cam.current; c.vx = -e.deltaX * 0.35 + c.vx * 0.5; c.vy = -e.deltaY * 0.35 + c.vy * 0.5; c.idle = 0 }
    const key = (e: KeyboardEvent) => { const c = cam.current, k: Record<string, [number, number]> = { ArrowLeft: [14, 0], ArrowRight: [-14, 0], ArrowUp: [0, 14], ArrowDown: [0, -14] }; const d = k[e.key]; if (d) { e.preventDefault(); c.vx = d[0]; c.vy = d[1]; c.idle = 0 } }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false }); window.addEventListener('keydown', key)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); el.removeEventListener('pointermove', look); el.removeEventListener('pointerleave', out); window.removeEventListener('keydown', key) }
  }, [])

  /* filters: the wall blurs out, swaps, and comes back into focus */
  const pick = (k: 'All' | SwipeKind) => {
    if (k === kind) return
    setKind(k); setFade(true)
    window.setTimeout(() => { setShown(k); cam.current.vx = 0; cam.current.vy = 0; requestAnimationFrame(() => requestAnimationFrame(() => setFade(false))) }, 320)
  }
  const cx = size.w / 2, cy = size.h / 2
  const count = (k: 'All' | SwipeKind) => (k === 'All' ? SWIPE.length : SWIPE.filter((s) => s.kind === k).length)

  return (
    <main id="main" tabIndex={-1} className="fixed inset-0 z-0 overflow-hidden bg-paper outline-none">
      <div ref={stage} className="absolute inset-0 cursor-default touch-none select-none" aria-label="Playground: drag to look around">
        <div ref={wall} className="absolute inset-0 origin-center will-change-transform [perspective:1000px] [transform-style:preserve-3d]">
          {L.items.map((p, i) => {
            const d = Math.hypot(p.x - cx, p.y - cy)
            const on = vis.has(i)
            return (
              <div key={`${shown}-${i}`} ref={(n) => { nodes.current[i] = n }} className="absolute left-0 top-0 will-change-transform" style={{ width: p.w, height: p.h }}>
                <div data-card={pool.indexOf(p.s)} data-sound="none" role="button" tabIndex={0} aria-label={`Open ${p.s.title}`}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sfx('look-closer'); setOpen({ at: pool.indexOf(p.s), from: e.currentTarget.getBoundingClientRect() }) } }}
                  className={cn('group relative size-full overflow-hidden rounded-[10px] bg-paper-2 shadow-[0_12px_28px_-18px_rgb(0_0_0/.4)] transition-[opacity,filter,scale,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)]',
                  fade ? 'scale-95 opacity-0 blur-[14px]' : 'opacity-100 blur-0')}
                  style={{ transitionDelay: fade ? '0ms' : `${Math.min(450, d * 0.25)}ms` }}>
                  <div data-pz className="size-full transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] will-change-transform">
                    {(on || !p.s.video) && <Media s={lite(p.s)} playing={on} />}
                    {p.s.video && !on && p.s.poster && <img src={thumb(p.s.poster)} alt="" className="pointer-events-none size-full object-cover" />}
                  </div>
                  {p.s.video && <span className="pointer-events-none absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-paper/80 text-[8px] text-ink backdrop-blur">▶</span>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* soft edges so the wall melts into the screen */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(130%_110%_at_50%_50%,transparent_66%,var(--paper)_100%)]" />

      <div className="absolute inset-x-0 bottom-5 z-10 flex flex-col items-center gap-2.5 px-3 md:bottom-7">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-paper/80 p-1 shadow-[0_20px_40px_-20px_rgb(0_0_0/.35)] backdrop-blur-xl [scrollbar-width:none]">
          {SWIPE_KINDS.map((k) => (
            <button key={k} type="button" data-sound="select" onClick={() => pick(k)} className={cn('press relative h-9 shrink-0 rounded-full px-4 text-[13px] font-medium tracking-[-0.01em]', kind === k ? 'text-paper' : 'text-ink-2 hover:bg-fill-h hover:text-ink')}>
              {kind === k && <motion.span layoutId="pg-kind" className="absolute inset-0 rounded-full bg-ink" transition={UI} />}
              <span className="relative">{k}<span className="tnum ml-1.5 text-[11px] opacity-60">{count(k)}</span></span>
            </button>
          ))}
        </div>
      </div>

      {createPortal(<Viewer list={pool} at={open?.at ?? null} from={open?.from ?? null} onClose={() => { sfx('step-back'); setOpen(null) }} onAt={(k) => setOpen({ at: k, from: null })} />, document.body)}
    </main>
  )
}
