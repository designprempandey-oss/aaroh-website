import * as React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Seg } from '@/components/kit'
import { Palette } from './parts'
import { useLook } from './viewer'
import type { Shot, SwitchSet } from '@/cases/types'
import { isCalm } from '@/lib/calm'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { EASE_OUT } from '@/lib/motion'

/* One idea, two ways to dress it. The switch swaps the whole set; with `pixels`
   it falls apart into squares of the new palette and comes back as the other. */

export function Switch({ sets, label, pixels }: { sets: [SwitchSet, SwitchSet]; label: string; pixels?: boolean }) {
  const [on, setOn] = React.useState(0), set = sets[on]
  /* three or five: one large, the others stacked beside it */
  const many = set.shots.length > 3
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 md:mb-5">
        <Seg label={label} value={String(on)} onChange={(v) => { sfx(pixels ? 'shuffle' : 'forward'); setOn(+v) }} options={sets.map((s, i) => ({ value: String(i), label: s.name }))} />
        <div className="relative min-h-[1.5em]" aria-live="polite"><AnimatePresence mode="popLayout" initial={false}><motion.p key={on} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.25, ease: EASE_OUT }} className="t-small text-muted">{set.line}</motion.p></AnimatePresence></div>
      </div>
      <div className={cn('grid grid-cols-2 gap-2 md:gap-3', many ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
        {set.shots.map((_, i) => <Tile key={i} i={i} on={on} faces={[sets[0].shots[i], sets[1].shots[i]]} lists={[sets[0].shots, sets[1].shots]} colors={pixels ? sets[on].swatches.map((s) => s.hex) : null} className={cn(i === 0 && 'col-span-2 lg:row-span-2')} />)}
      </div>
      <div className="mt-2 md:mt-3"><AnimatePresence mode="wait" initial={false}><motion.div key={on} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}><Palette swatches={set.swatches} /></motion.div></AnimatePresence></div>
    </div>
  )
}

function Tile({ i, on, faces, lists, colors, className }: { i: number; on: number; faces: [Shot, Shot]; lists: [Shot[], Shot[]]; colors: string[] | null; className?: string }) {
  const look = useLook(), el = React.useRef<HTMLButtonElement>(null), cv = React.useRef<HTMLCanvasElement>(null)
  const [show, setShow] = React.useState(on)
  React.useEffect(() => {
    if (show === on) return
    const c = cv.current, g = c?.getContext('2d')
    if (!colors || !c || !g || isCalm()) { const t = setTimeout(() => setShow(on), colors ? 0 : i * 45); return () => clearTimeout(t) }
    /* squares arrive in the new colours, the picture swaps behind them, and they leave */
    const W = (c.width = c.clientWidth), H = (c.height = c.clientHeight), s = Math.max(12, Math.round(W / 22)), nx = Math.ceil(W / s), ny = Math.ceil(H / s)
    const order = Array.from({ length: nx * ny }, (_, k) => k).sort(() => Math.random() - 0.5)
    let raf = 0, t0 = 0, a = 0, b = 0, swapped = false
    const tick = (t: number) => {
      t0 ||= t + i * 40; const p = (t - t0) / 250
      for (; a < order.length && a / order.length < p; a++) { g.fillStyle = colors[(Math.random() * colors.length) | 0]; g.fillRect((order[a] % nx) * s, ((order[a] / nx) | 0) * s, s + 0.5, s + 0.5) }
      if (p >= 1.05 && !swapped) { swapped = true; setShow(on) }
      for (; b < order.length && b / order.length < p - 1.35; b++) { const k = order[(b * 7 + 3) % order.length]; g.clearRect((k % nx) * s, ((k / nx) | 0) * s, s + 0.5, s + 0.5) }
      if (p < 2.5) raf = requestAnimationFrame(tick); else g.clearRect(0, 0, W, H)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); g.clearRect(0, 0, W, H); if (!swapped) setShow(on) }
  }, [on]) // eslint-disable-line react-hooks/exhaustive-deps
  const m = faces[show]
  return (
    <button ref={el} type="button" data-sound="none" aria-label={`Look closer: ${m.cap ?? m.alt}`} onClick={() => look(lists[show], i, el.current)} className={cn('group/t relative block aspect-video cursor-zoom-in overflow-hidden rounded-tile border border-line bg-paper-2', className)}>
      {faces.map((f, k) => <img key={f.src} src={f.src} alt="" loading="lazy" decoding="async" draggable={false} className={cn('absolute inset-0 size-full object-cover object-top', !colors && 'transition-[opacity,scale] duration-500 ease-[var(--ease-smooth-out)]', k === show ? 'z-[1] scale-100 opacity-100' : cn('opacity-0', !colors && 'scale-[1.03]'))} />)}
      <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] size-full [image-rendering:pixelated]" />
    </button>
  )
}
