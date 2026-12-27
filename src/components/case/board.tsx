import * as React from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, type AnimationPlaybackControls } from 'motion/react'
import { MinusSignIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { Btn, Seg } from '@/components/kit'
import type { BoardData } from '@/cases/types'
import { isCalm } from '@/lib/calm'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* A real working board, to wander around in. Drag it, or press a place and the
   camera flies there. It never takes the page's scroll: only a pinch zooms. */

const FLY = { type: 'spring', visualDuration: 0.75, bounce: 0.08 } as const
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function Board({ boards }: { boards: BoardData[] }) {
  const [which, setWhich] = React.useState(0), b = boards[which]
  const [spot, setSpot] = React.useState(-1)
  const view = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState<[number, number]>([0, 0])
  React.useLayoutEffect(() => { const p = view.current!; const m = () => setSize([p.clientWidth, p.clientHeight]); m(); const ro = new ResizeObserver(m); ro.observe(p); return () => ro.disconnect() }, [])
  /* at zoom 1 the board covers the window; x and y are where its middle is, in shares of the board */
  const [vw, vh] = size, W = Math.max(vw, vh * b.m.r), H = W / b.m.r
  const x = useMotionValue(0.5), y = useMotionValue(0.5), z = useMotionValue(1), el = React.useRef<HTMLImageElement>(null)
  const draw = React.useCallback(() => { if (el.current) el.current.style.transform = `translate3d(${vw / 2 - x.get() * W * z.get()}px, ${vh / 2 - y.get() * H * z.get()}px, 0) scale(${z.get()})` }, [vw, vh, W, H, x, y, z])
  for (const m of [x, y, z]) useMotionValueEvent(m, 'change', draw) // eslint-disable-line react-hooks/rules-of-hooks
  React.useLayoutEffect(draw, [draw])
  const runs = React.useRef<AnimationPlaybackControls[]>([])
  const halt = () => { runs.current.forEach((r) => r.stop()); runs.current = [] }
  const edge = (k: number) => [Math.min(0.5, vw / 2 / (W * k)), Math.min(0.5, vh / 2 / (H * k))]
  const fly = (tx: number, ty: number, tz: number) => {
    halt(); const k = clamp(tz, 1, 7), [ex, ey] = edge(k), to: [typeof x, number][] = [[x, clamp(tx, ex, 1 - ex)], [y, clamp(ty, ey, 1 - ey)], [z, k]]
    if (isCalm()) to.forEach(([m, v]) => m.set(v)); else runs.current = to.map(([m, v]) => animate(m, v, FLY))
  }
  const visit = (i: number) => { setSpot(i); const [, l, t, w, h] = b.spots[i]; fly((l + w / 2) / 100, (t + h / 2) / 100, Math.min(vw / ((w / 100) * W), vh / ((h / 100) * H)) * 0.86) }
  const zoom = (k: number) => { sfx(k > 1 ? 'look-closer' : 'step-back', { gain: 0.6 }); setSpot(-1); fly(x.get(), y.get(), z.get() * k) }
  const swap = (i: number) => { setWhich(i); setSpot(-1); halt(); x.set(0.5); y.set(0.5); z.set(1) }
  /* the hand */
  const hand = React.useRef<{ px: number; py: number; vx: number; vy: number; t: number } | null>(null), [held, setHeld] = React.useState(false)
  const down = (e: React.PointerEvent) => { if (e.button) return; halt(); e.currentTarget.setPointerCapture(e.pointerId); hand.current = { px: e.clientX, py: e.clientY, vx: 0, vy: 0, t: e.timeStamp }; setHeld(true) }
  const move = (e: React.PointerEvent) => {
    const h = hand.current; if (!h) return
    const dx = e.clientX - h.px, dy = e.clientY - h.py, dt = Math.max(1, e.timeStamp - h.t), k = z.get(), [ex, ey] = edge(k)
    /* past the edge it gives, but less and less */
    const pull = (v: number, d: number, lo: number, hi: number) => { const n = v - d; return n < lo || n > hi ? v - d * 0.3 : n }
    x.set(pull(x.get(), dx / (W * k), ex, 1 - ex)); y.set(pull(y.get(), dy / (H * k), ey, 1 - ey))
    Object.assign(h, { px: e.clientX, py: e.clientY, vx: h.vx * 0.6 + (dx / dt) * 0.4, vy: h.vy * 0.6 + (dy / dt) * 0.4, t: e.timeStamp }); if (Math.abs(dx) + Math.abs(dy) > 3) setSpot(-1)
  }
  const up = (e: React.PointerEvent) => { const h = hand.current; if (!h) return; hand.current = null; setHeld(false); const k = z.get(), go = e.timeStamp - h.t < 60 ? 260 : 0; fly(x.get() - (h.vx * go) / (W * k), y.get() - (h.vy * go) / (H * k), k) }
  React.useEffect(() => { const v = view.current!; const w = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); halt(); const k = clamp(z.get() * Math.exp(-e.deltaY * 0.012), 1, 7), [ex, ey] = edge(k); z.set(k); x.set(clamp(x.get(), ex, 1 - ex)); y.set(clamp(y.get(), ey, 1 - ey)); setSpot(-1) }; v.addEventListener('wheel', w, { passive: false }); return () => v.removeEventListener('wheel', w) })
  const key = (e: React.KeyboardEvent) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); const k = z.get(); fly(x.get() + (d[0] * vw * 0.25) / (W * k), y.get() + (d[1] * vh * 0.25) / (H * k), k) } else if (e.key === '+' || e.key === '=') zoom(1.6); else if (e.key === '-') zoom(1 / 1.6) }
  return (
    <figure>
      <div className="relative overflow-hidden rounded-card border border-line bg-[#1e1e1e]">
        <div ref={view} role="application" aria-label={`${b.name}. Drag, or use the arrow keys, to look around. Plus and minus zoom.`} tabIndex={0} data-sound="none" onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={() => zoom(1.8)}
          className={cn('relative h-[56svh] max-h-[620px] min-h-[340px] touch-pan-y select-none overflow-hidden focus-visible:-outline-offset-2', held ? 'cursor-grabbing' : 'cursor-grab')}>
          <motion.img key={b.m.src} ref={el} src={b.m.src} alt={b.m.alt} loading="lazy" decoding="async" draggable={false} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="absolute left-0 top-0 max-w-none origin-top-left will-change-transform" style={{ width: W, height: H }} />
        </div>
        {boards.length > 1 && <div className="absolute left-3 top-3 md:left-4 md:top-4"><Seg tone="glass" label="Board" value={String(which)} onChange={(v) => swap(+v)} options={boards.map((q, i) => ({ value: String(i), label: q.name }))} /></div>}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 md:inset-x-4 md:bottom-4">
          <div className="pointer-events-auto flex min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none]">
            {b.spots.map(([n], i) => <button key={n} type="button" aria-pressed={spot === i} onClick={() => visit(i)} className={cn('press h-8 shrink-0 rounded-full px-3.5 text-[13px] font-medium tracking-[-0.01em] backdrop-blur-xl', spot === i ? 'bg-white text-black' : 'bg-black/60 text-white hover:bg-black/80')}>{n}</button>)}
          </div>
          <div className="pointer-events-auto flex shrink-0 gap-1 max-sm:hidden">
            <Btn size="sm" icon={MinusSignIcon} label="Zoom out" data-sound="none" onClick={() => zoom(1 / 1.6)} className="!bg-black/60 !text-white backdrop-blur-xl hover:!bg-black/80" />
            <Btn size="sm" icon={PlusSignIcon} label="Zoom in" data-sound="none" onClick={() => zoom(1.6)} className="!bg-black/60 !text-white backdrop-blur-xl hover:!bg-black/80" />
          </div>
        </div>
      </div>
      <figcaption className="t-small mt-3 max-w-[62ch] text-muted">{b.cap}</figcaption>
    </figure>
  )
}
