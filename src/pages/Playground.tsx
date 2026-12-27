import * as React from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { MinusSignIcon, PauseIcon, PlayIcon, PlusSignIcon, ShuffleIcon } from '@hugeicons/core-free-icons'
import { Seg, type Icon } from '@/components/kit'
import { Viewer, type Look } from '@/components/Viewer'
import { useCalm } from '@/lib/calm'
import { Film } from '@/lib/film'
import { giveBack } from '@/lib/focus'
import { useMedia } from '@/lib/media'
import { D, EASE_OUT } from '@/lib/motion'
import { scaleNote, sfx } from '@/lib/sfx'
import { SWIPE, SWIPE_KINDS, type Swipe, type SwipeKind } from '@/lib/swipe'
import { GATHER_MS, Wall, layout, type Item } from '@/lib/wall'
import { cn } from '@/lib/utils'

/* Playground: every shot, loop and experiment on one endless wall. Throw it, scroll it,
   pinch it or use the arrow keys; lean on a card and it comes up to you; press it and it
   is lifted out of the wall into the viewer, and put back in the same gap after.
   How the wall moves is in lib/wall. */

/* the wall shows light copies: small stills and the 360p loops; the viewer loads the full files */
const thumb = (u: string) => u.replace(/\.jpg$/, '.t.jpg')
const small = (s: Swipe) => thumb(s.poster ?? s.src)
const toLook = (s: Swipe): Look => ({ src: s.src, poster: s.poster, video: s.video, r: s.w / s.h, alt: s.title, cap: s.title, kind: s.kind, thumb: small(s) })

type Kind = 'All' | SwipeKind
type Put = (i: number, n: HTMLElement | null) => void

/** the wall's own loop: a small copy, painted over the card's picture */
function Moving({ src, shown, onShow }: { src: string; shown: boolean; onShow: () => void }) {
  const c = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => { const f = new Film(c.current!, src, undefined, onShow); f.play(); return () => f.end() }, [src, onShow])
  return <canvas ref={c} aria-hidden="true" className={cn('pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-300', !shown && 'opacity-0')} />
}

const Card = React.memo(function Card({ p, i, on, put, onLoad, onOpen, onReach }: { p: Item; i: number; /** its loop is playing */ on: boolean; put: Put; onLoad: () => void; onOpen: (i: number) => void; onReach: (i: number) => void }) {
  const [moving, setMoving] = React.useState(false), show = React.useCallback(() => setMoving(true), [])
  React.useEffect(() => { if (!on) setMoving(false) }, [on])
  return (
    <div ref={(n) => put(i, n)} className="absolute left-0 top-0 will-change-transform" style={{ width: p.w, height: p.h, visibility: 'hidden' }}>
      {/* copies of a file fill the wall; the keyboard and screen readers meet each file once */}
      <div data-i={i} data-sound="none" {...(p.first ? { role: 'button', tabIndex: 0, 'aria-label': `Open ${p.s.title}` } : { 'aria-hidden': true })}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(i) } }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) onReach(i) }}
        className="relative size-full cursor-zoom-in overflow-hidden rounded-[10px] bg-paper-2 shadow-[0_12px_28px_-18px_rgb(0_0_0/.4)] focus-visible:outline-offset-4">
        <div data-pz className="size-full transition-transform duration-[700ms] ease-[var(--ease-smooth-out)]">
          <img src={small(p.s)} alt="" decoding="async" draggable={false} onLoad={onLoad} className="pointer-events-none size-full object-cover" />
          {on && <Moving src={p.s.src.replace(/\.mp4$/, '.r.mp4')} shown={moving} onShow={show} />}
        </div>
        {p.s.video && <span aria-hidden="true" className={cn('pointer-events-none absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-black/55 text-white transition-opacity duration-300', moving && 'opacity-0')}><HugeiconsIcon icon={PlayIcon} size={10} strokeWidth={2.4} /></span>}
      </div>
    </div>
  )
})

type Say = (s: Swipe | null) => void
/** The name of the card under the pointer, on a short lead behind it. It keeps its own state, so the wall never re-renders for it. */
function Name({ say, move }: { say: React.RefObject<Say>; move: React.RefObject<(x: number, y: number) => void> }) {
  const [s, setS] = React.useState<Swipe | null>(null), [flip, setFlip] = React.useState(false)
  const mx = useMotionValue(-200), my = useMotionValue(-200), spring = { stiffness: 620, damping: 44, mass: 0.6 }, x = useSpring(mx, spring), y = useSpring(my, spring), last = React.useRef(false)
  say.current = (n) => { if (n && !last.current) { x.jump(mx.get()); y.jump(my.get()) } last.current = !!n; setS(n) }
  move.current = (a, b) => { mx.set(a); my.set(b); const f = a > window.innerWidth - 260; setFlip((v) => (v === f ? v : f)) }
  return (
    <motion.div aria-hidden="true" style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-20">
      <AnimatePresence>
        {s && (
          <motion.span key="name" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1, transition: { duration: D.quick, ease: EASE_OUT } }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.1 } }}
            className={cn('t-micro absolute top-5 flex whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-paper', flip ? 'right-3 origin-top-right' : 'left-4 origin-top-left')}>{s.title}<span className="ml-1.5 opacity-60">{s.kind}</span></motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const Tool = ({ icon, label, onClick, className, sound }: { icon: Icon; label: string; onClick: () => void; className?: string; sound?: string }) => (
  <button type="button" aria-label={label} title={label} data-sound={sound} onClick={onClick} className={cn('press grid size-8 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-fill-a hover:text-ink', className)}><HugeiconsIcon icon={icon} size={16} strokeWidth={1.8} /></button>
)

export function Playground() {
  const calm = useCalm(), touch = !useMedia('(hover: hover)')
  /* the switch moves at once; the wall follows when the deck has been picked up */
  const [kind, setKind] = React.useState<Kind>('All')
  const [view, setView] = React.useState<{ id: number; kind: Kind; seed: number }>({ id: 0, kind: 'All', seed: 0 })
  const [open, setOpen] = React.useState<{ id: number; at: number; k: number } | null>(null)
  const [playing, setPlaying] = React.useState<Set<number>>(new Set())
  const [paused, setPaused] = React.useState(false), [met, setMet] = React.useState(false), [ready, setReady] = React.useState(false), [dim, setDim] = React.useState(false)
  const [size, setSize] = React.useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const stage = React.useRef<HTMLDivElement>(null), el = React.useRef<HTMLDivElement>(null), nodes = React.useRef<(HTMLElement | null)[]>([])
  const wall = React.useRef<Wall>(null as unknown as Wall), loaded = React.useRef(0), dealt = React.useRef(-1), timer = React.useRef(0), opened = React.useRef(0), quiet = React.useRef(false)
  const say = React.useRef<Say>(() => {}), move = React.useRef<(x: number, y: number) => void>(() => {})

  const set = React.useMemo(() => (view.kind === 'All' ? SWIPE : SWIPE.filter((s) => s.kind === view.kind)), [view.kind])
  const L = React.useMemo(() => layout(set, size.w, size.h, view.seed), [set, size, view.seed])
  const looks = React.useMemo(() => set.map(toLook), [set])
  const put = React.useCallback<Put>((i, n) => { nodes.current[i] = n }, [])
  const count = React.useCallback(() => { loaded.current++ }, [])

  React.useEffect(() => {
    document.title = 'Playground · Aaroh'
    const root = document.documentElement, prev = root.style.overflow; root.style.overflow = 'hidden'
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    /* leaving: stop at once, so the page turn has the machine to itself */
    const nav = () => wall.current.stop()
    window.addEventListener('resize', on); window.addEventListener('aaroh:nav', nav)
    return () => { root.style.overflow = prev; window.removeEventListener('resize', on); window.removeEventListener('aaroh:nav', nav); clearTimeout(timer.current) }
  }, [])
  React.useLayoutEffect(() => {
    const w = (wall.current = new Wall(el.current!))
    w.onSeen = (s) => setPlaying((old) => (old.size === s.size && [...s].every((k) => old.has(k)) ? old : s))
    w.start(); return () => w.stop()
  }, [])
  React.useEffect(() => { wall.current.calm = calm; wall.current.paused = paused; wall.current.wake() }, [calm, paused])
  /* a new set waits as a deck until enough of its pictures are here, then it is dealt */
  React.useLayoutEffect(() => {
    const w = wall.current, done = dealt.current === view.id || calm
    w.set(L, nodes.current, done)
    if (done) { dealt.current = view.id; setReady(true); return }
    const t0 = performance.now(), first = view.id === 0
    const id = window.setInterval(() => {
      const t = performance.now() - t0
      if (t < (first ? 260 : 30) || (first && t < 1100 && loaded.current < Math.min(28, L.items.length))) return
      clearInterval(id); dealt.current = view.id; w.deal(); window.setTimeout(() => setReady(true), 900)
    }, 30)
    return () => clearInterval(id)
  }, [L, view.id, calm])

  /** pick the wall up, change what it shows, deal it again */
  const change = (next: { kind?: Kind; seed?: number }) => {
    clearTimeout(timer.current); say.current(null)
    const swap = () => { nodes.current = []; setPlaying(new Set()); setView((v) => ({ ...v, ...next, id: v.id + 1 })) }
    if (calm) { setDim(true); timer.current = window.setTimeout(() => { swap(); setDim(false) }, 150); return }
    sfx('shuffle'); wall.current.gather(); timer.current = window.setTimeout(swap, GATHER_MS)
  }

  /* the viewer: the card itself leaves the wall, and comes back to the gap */
  const show = (k: number, on: boolean) => { const c = nodes.current[k]?.firstElementChild as HTMLElement | undefined; if (c) c.style.opacity = on ? '' : '0' }
  const lift = React.useCallback((k: number) => { const p = L.items[k]; if (!p) return; sfx('look-closer'); say.current(null); wall.current.busy = true; wall.current.lean(-1); show(k, false); setMet(true); setOpen({ id: ++opened.current, at: p.i, k }) }, [L])
  const reach = React.useCallback((k: number) => { if (quiet.current) return; wall.current.centre(k); setMet(true) }, [])
  const page = (at: number) => { if (!open) return; const k = wall.current.find(at); show(open.k, true); show(k, false); wall.current.centre(k, true); setOpen({ ...open, at, k }) }
  const close = () => {
    sfx('step-back')
    /* the keyboard goes back to the piece you were looking at, without moving the wall under it */
    const c = open && nodes.current[wall.current.find(open.at)]?.firstElementChild as HTMLElement | undefined
    quiet.current = true; setOpen(null); giveBack(c); quiet.current = false
  }

  /* your hand on the wall */
  React.useEffect(() => {
    const s = stage.current!, w = () => wall.current
    const pts = new Map<number, { x: number; y: number }>()
    let far = 0, path: [t: number, x: number, y: number][] = [], pinch: { d: number; x: number; y: number } | null = null, pz: HTMLElement | null = null, hot = -1, rung = 0, late = 0
    const card = (x: number, y: number) => (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>('[data-i]') ?? null
    const lean = (c: HTMLElement | null, x = 0, y = 0) => {
      const i = c ? Number(c.dataset.i) : -1, p = L.items[i]
      if (i !== hot) { hot = i; w().lean(i); say.current(p?.s ?? null); const t = performance.now(); if (p && t - rung > 90) { rung = t; sfx('notch', { transpose: scaleNote(p.col % 8) - 9, gain: 0.3 }) } }
      /* the picture drifts a little against the pointer inside its frame */
      const next = c?.querySelector<HTMLElement>('[data-pz]') ?? null
      if (pz && pz !== next) pz.style.transform = ''; pz = next
      if (c && pz && !w().calm) { const r = c.getBoundingClientRect(); pz.style.transform = `scale(1.07) translate(${(((x - r.left) / r.width - 0.5) * -5).toFixed(2)}%, ${(((y - r.top) / r.height - 0.5) * -5).toFixed(2)}%)` }
    }
    const two = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
    const down = (e: PointerEvent) => {
      if (e.button) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); s.setPointerCapture(e.pointerId)
      if (pts.size === 2) { pinch = two(); far = 99; return }
      far = 0; path = [[e.timeStamp, e.clientX, e.clientY]]; w().throw(0, 0); w().held = true; w().mx = e.clientX; w().my = e.clientY
    }
    const go = (e: PointerEvent) => {
      const a = pts.get(e.pointerId)
      if (!a) { if (e.pointerType !== 'mouse') return; w().pointer = true; w().mx = e.clientX; w().my = e.clientY; w().wake(); move.current(e.clientX, e.clientY); lean((e.target as HTMLElement).closest<HTMLElement>('[data-i]'), e.clientX, e.clientY); return }
      const dx = e.clientX - a.x, dy = e.clientY - a.y; pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pinch && pts.size === 2) { const n = two(); w().zoom(n.d / pinch.d, n.x, n.y, true); w().pan(n.x - pinch.x, n.y - pinch.y); pinch = n; return }
      far += Math.abs(dx) + Math.abs(dy); w().mx = e.clientX; w().my = e.clientY
      if (far >= 6) { if (hot >= 0) lean(null); s.dataset.held = '1' }
      w().pan(dx, dy); path.push([e.timeStamp, e.clientX, e.clientY]); while (path.length > 2 && e.timeStamp - path[0][0] > 90) path.shift()
    }
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return
      if (pts.size) { pinch = null; path = []; return }
      pinch = null; w().held = false; delete s.dataset.held
      if (far < 6) { if (e.type === 'pointerup') { const c = card(e.clientX, e.clientY); if (c) lift(Number(c.dataset.i)) } return }
      setMet(true)
      const a = path[0], b = path[path.length - 1], t = a && b ? (b[0] - a[0]) / 1000 : 0
      if (t > 0 && e.timeStamp - b[0] < 70) { const vx = (b[1] - a[1]) / t, vy = (b[2] - a[2]) / t, v = Math.hypot(vx, vy); w().throw(vx, vy); if (v > 900) sfx('air', { gain: Math.min(0.9, 0.3 + v / 6000), transpose: vx > 0 ? 2 : -2 }) }
    }
    const out = () => { w().pointer = false; w().wake(); lean(null) }
    const wheel = (e: WheelEvent) => {
      e.preventDefault(); const u = e.deltaMode ? 18 : 1
      /* a pinch on a trackpad arrives as a wheel with ctrl held */
      if (e.ctrlKey || e.metaKey) w().zoom(Math.exp(-Math.max(-40, Math.min(40, e.deltaY * u)) * 0.011), e.clientX, e.clientY)
      else { w().vx = w().vy = 0; w().pan(-e.deltaX * u, -e.deltaY * u) }
      setMet(true); if (hot >= 0) lean(null)
      clearTimeout(late); late = window.setTimeout(() => { if (w().pointer && !pts.size) lean(card(w().mx, w().my), w().mx, w().my) }, 140)
    }
    const key = (e: KeyboardEvent) => {
      const v = 860, d = ({ ArrowLeft: [v, 0], ArrowRight: [-v, 0], ArrowUp: [0, v], ArrowDown: [0, -v] } as Record<string, [number, number]>)[e.key]
      if (d) { e.preventDefault(); w().throw(...d); setMet(true) } else if (e.key === '+' || e.key === '=') w().zoom(1.25); else if (e.key === '-') w().zoom(0.8)
    }
    s.addEventListener('pointerdown', down); s.addEventListener('pointermove', go); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); s.addEventListener('pointerleave', out)
    s.addEventListener('wheel', wheel, { passive: false }); window.addEventListener('keydown', key)
    return () => { clearTimeout(late); s.removeEventListener('pointerdown', down); s.removeEventListener('pointermove', go); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up); s.removeEventListener('pointerleave', out); s.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key) }
  }, [L, lift])

  return (
    <main id="main" tabIndex={-1} className="fixed inset-0 z-0 overflow-hidden bg-paper outline-none">
      <h1 className="sr-only">Playground: experiments, ideas and things we made</h1>
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex flex-col items-center gap-2 px-3 md:bottom-7">
        <AnimatePresence>
          {ready && !met && (
            <motion.p key="hint" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { duration: D.medium, ease: EASE_OUT } }} exit={{ opacity: 0, y: 4, transition: { duration: D.quick } }}
              className="t-label mb-1 rounded-full bg-ink px-3.5 py-2 text-paper">{touch ? 'Drag to look around. Tap a card to open it.' : 'Drag or scroll to look around. Press a card to open it.'}</motion.p>
          )}
        </AnimatePresence>
        <div className="pointer-events-auto flex max-w-full flex-col-reverse items-center gap-2 md:flex-row">
          <Seg tone="glass" label="What to show" value={kind} onChange={(k) => { if (k !== kind) { setKind(k); change({ kind: k }) } }} options={SWIPE_KINDS.map((k) => ({ value: k, label: k, count: k === 'All' ? SWIPE.length : SWIPE.filter((s) => s.kind === k).length }))} />
          <div role="group" aria-label="The wall" className="flex items-center gap-0.5 rounded-full border border-line bg-card/80 p-1 shadow-[var(--shadow-lg)] backdrop-blur-xl">
            <Tool icon={ShuffleIcon} label="Shuffle the wall" sound="none" onClick={() => change({ seed: view.seed + 1 })} />
            <Tool icon={MinusSignIcon} label="Zoom out" className="max-md:hidden" onClick={() => wall.current.zoom(0.8)} />
            <Tool icon={PlusSignIcon} label="Zoom in" className="max-md:hidden" onClick={() => wall.current.zoom(1.25)} />
            {!calm && <Tool icon={paused ? PlayIcon : PauseIcon} label={paused ? 'Let the wall drift' : 'Hold the wall still'} onClick={() => setPaused((p) => !p)} />}
          </div>
        </div>
      </div>

      <div ref={stage} role="group" aria-label="The wall. Drag it, or use the arrow keys, to look around" className="absolute inset-0 cursor-grab touch-none select-none data-held:cursor-grabbing data-held:[&_*]:cursor-grabbing">
        <div className={cn('absolute inset-0 [perspective:1200px] transition-opacity duration-150', dim && 'opacity-0')}>
          <div ref={el} className="absolute inset-0 origin-center will-change-transform [perspective:1000px]">
            {L.items.map((p, i) => <Card key={`${view.id}-${i}`} p={p} i={i} on={playing.has(i) && !open && !calm} put={put} onLoad={count} onOpen={lift} onReach={reach} />)}
          </div>
        </div>
      </div>
      {/* soft edges so the wall melts into the screen */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(130%_110%_at_50%_50%,transparent_66%,var(--paper)_100%)]" />

      <Name say={say} move={move} />
      {createPortal(
        <AnimatePresence>
          {open && <Viewer key={open.id} list={looks} at={open.at} strip spot={() => nodes.current[open.k]?.getBoundingClientRect() ?? null} onAt={page} onClose={close} onGone={() => { show(open.k, true); wall.current.land(open.k); wall.current.busy = false }} />}
        </AnimatePresence>, document.body)}
    </main>
  )
}
