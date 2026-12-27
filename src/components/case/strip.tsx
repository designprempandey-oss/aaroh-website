import * as React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Btn, Loop } from '@/components/kit'
import { useLook } from './viewer'
import type { Shot } from '@/cases/types'
import { useMedia } from '@/lib/media'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { EASE_OUT } from '@/lib/motion'

/** A row that runs off the edge. It is a normal scroller, so trackpads, touch and
 *  the keyboard already work; a mouse can also grab it and let it glide. */
export function Strip({ items, cap }: { items: Shot[]; cap?: string }) {
  const look = useLook(), row = React.useRef<HTMLUListElement>(null)
  const stills = items.filter((m) => !m.video)
  const [ends, setEnds] = React.useState<[boolean, boolean]>([true, false])
  React.useEffect(() => { const r = row.current!; const on = () => setEnds([r.scrollLeft < 8, r.scrollLeft + r.clientWidth > r.scrollWidth - 8]); on(); r.addEventListener('scroll', on, { passive: true }); const ro = new ResizeObserver(on); ro.observe(r); return () => { r.removeEventListener('scroll', on); ro.disconnect() } }, [])
  const step = (d: number) => { const r = row.current!; sfx(d < 0 ? 'back' : 'forward'); r.scrollBy({ left: d * Math.max(260, r.clientWidth * 0.62), behavior: 'smooth' }) }
  const drag = React.useRef({ on: false, x: 0, v: 0, t: 0, far: 0, raf: 0 })
  const lean = (v: number) => row.current?.style.setProperty('--lean', `${Math.max(-2.2, Math.min(2.2, v * -1.1)).toFixed(2)}deg`)
  const down = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse' || e.button) return; const d = drag.current; cancelAnimationFrame(d.raf); Object.assign(d, { on: true, x: e.clientX, v: 0, t: e.timeStamp, far: 0 }) }
  React.useEffect(() => {
    const d = drag.current
    const move = (e: PointerEvent) => { if (!d.on) return; const dx = e.clientX - d.x, dt = Math.max(1, e.timeStamp - d.t); d.far += Math.abs(dx); if (d.far > 5) row.current!.dataset.drag = '1'; row.current!.scrollLeft -= dx; d.v = d.v * 0.7 + (dx / dt) * 0.3; d.x = e.clientX; d.t = e.timeStamp; lean(d.v) }
    const up = () => {
      if (!d.on) return; d.on = false; let v = d.v * 16; setTimeout(() => { if (row.current) delete row.current.dataset.drag }, 0)
      const glide = () => { if (!row.current) return; row.current.scrollLeft -= v; v *= 0.945; lean(v / 16); if (Math.abs(v) > 0.4) d.raf = requestAnimationFrame(glide); else lean(0) }
      if (Math.abs(v) > 1) glide(); else lean(0)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); cancelAnimationFrame(d.raf) }
  }, [])
  return (
    <div>
      <ul ref={row} onPointerDown={down} className="-mx-5 flex cursor-grab gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] active:cursor-grabbing data-drag:select-none md:-mx-10 md:gap-4 md:px-10">
        {items.map((m) => (
          <li key={m.src} className="h-[300px] shrink-0 overflow-hidden rounded-tile border border-line bg-paper-2 transition-transform duration-200 ease-out md:h-[430px]" style={{ aspectRatio: String(m.r), transform: 'rotate(var(--lean, 0deg))' }}>
            {m.video ? <Loop m={m} /> : <button type="button" data-sound="none" aria-label={`Look closer: ${m.cap ?? m.alt}`} onClick={(e) => { if (row.current?.dataset.drag) return; look(stills, stills.indexOf(m), e.currentTarget) }} className="block size-full cursor-[inherit] focus-visible:-outline-offset-2"><img src={m.src} alt={m.alt} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" /></button>}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-start justify-between gap-6">
        <p className="t-small max-w-[62ch] text-muted">{cap}</p>
        <div className="flex shrink-0 gap-1.5"><Btn size="sm" dir="left" label="Back along the row" data-sound="none" disabled={ends[0]} onClick={() => step(-1)} /><Btn size="sm" dir="right" label="Further along the row" data-sound="none" disabled={ends[1]} onClick={() => step(1)} /></div>
      </div>
    </div>
  )
}

/** Loops that share one row: the one you choose opens up, the rest fold to a slice. */
export function Clips({ items }: { items: { name: string; note: string; m: Shot }[] }) {
  const [on, setOn] = React.useState(0), wide = useMedia('(min-width: 768px)')
  const box = React.useRef<HTMLDivElement>(null), [w, setW] = React.useState(0)
  React.useLayoutEffect(() => { const b = box.current!; const m = () => setW(b.clientWidth); m(); const ro = new ResizeObserver(m); ro.observe(b); return () => ro.disconnect() }, [])
  const gap = 8, slice = wide ? 74 : 52, room = (wide ? w : 0) - (slice + gap) * (items.length - 1), H = wide ? Math.min(560, room / 1.42) : 0
  return (
    <div>
      <div ref={box} role="radiogroup" aria-label="Which part" className={cn('flex gap-2', !wide && 'flex-col')} style={wide ? { height: H || 460 } : undefined}>
        {items.map((c, i) => {
          const me = i === on, full = wide ? room : w, h = wide ? H : full / c.m.r
          return (
            <motion.div key={c.name} initial={false} animate={wide ? { width: me ? full : slice, height: H } : { width: w, height: me ? h : slice }} transition={{ type: 'spring', visualDuration: 0.5, bounce: 0.1 }}
              className="group/s relative shrink-0 overflow-hidden rounded-tile border border-line bg-paper-2">
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: Math.max(full, h * c.m.r), height: h }}>
                {me ? <Loop m={c.m} fit="cover" /> : <img src={c.m.poster} alt="" loading="lazy" decoding="async" className="size-full object-cover opacity-70 transition-opacity duration-150 group-hover/s:opacity-100" />}
              </span>
              <span className={cn('t-micro absolute bottom-2.5 left-2.5 whitespace-nowrap rounded-full backdrop-blur-md', me ? 'bg-black/65 px-2.5 py-1.5 text-white' : 'bg-card/90 text-ink', !me && (wide ? 'left-1/2 -translate-x-1/2 rotate-180 px-1.5 py-2.5 [writing-mode:vertical-rl]' : 'px-2.5 py-1.5'))}>{c.name}</span>
              <button type="button" role="radio" aria-checked={me} aria-label={c.name} tabIndex={me ? 0 : -1} data-sound="select" onClick={() => setOn(i)}
                onKeyDown={(e) => { const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key]; if (d) { e.preventDefault(); const n = (i + d + items.length) % items.length; setOn(n); box.current!.children[n].querySelector<HTMLElement>('[role=radio]')!.focus() } }}
                className={cn('absolute inset-0 z-[1] rounded-tile', me && 'pointer-events-none')} />
            </motion.div>
          )
        })}
      </div>
      <div className="mt-3 min-h-[1.6em]" aria-live="polite"><AnimatePresence mode="popLayout" initial={false}><motion.p key={on} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.25, ease: EASE_OUT }} className="t-small max-w-[62ch] text-muted">{items[on].note}</motion.p></AnimatePresence></div>
    </div>
  )
}
