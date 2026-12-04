import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Infinite ticker, same behaviour as the original Framer ticker effect:
 * velocity in px/s, slows on hover, optional drag with momentum.
 */
export function Ticker({ children, velocity = 60, hoverFactor = 0.5, reverse = false, draggable = false, gap = 12, className }: {
  children: React.ReactNode; velocity?: number; hoverFactor?: number; reverse?: boolean; draggable?: boolean; gap?: number; className?: string
}) {
  const root = React.useRef<HTMLDivElement>(null)
  const track = React.useRef<HTMLDivElement>(null)
  const [copies, setCopies] = React.useState(2)

  React.useEffect(() => {
    const r = root.current!, t = track.current!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let offset = 0, last = performance.now(), raf = 0, hovered = false, dragging = false, momentum: number | null = null, visible = true
    const setW = () => (t.firstElementChild as HTMLElement)?.getBoundingClientRect().width + gap || 0
    let loop = setW()
    const fit = () => { loop = setW(); setCopies(Math.max(2, Math.ceil((r.clientWidth * 2) / Math.max(loop, 1)) + 1)) }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(r)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(r)
    const tick = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000); last = now
      if (visible && !reduce && !dragging) {
        const base = -velocity * (reverse ? -1 : 1) * (hovered ? hoverFactor : 1)
        if (momentum !== null) { offset += momentum * dt; momentum *= Math.exp(-dt / 0.35); if (Math.abs(momentum) <= Math.abs(base)) momentum = null }
        else offset += base * dt
      }
      if (loop > 0) offset = (((offset % loop) + loop) % loop) - loop
      t.style.transform = `translate3d(${offset}px,0,0)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const enter = () => (hovered = true), leave = () => (hovered = false)
    r.addEventListener('pointerenter', enter); r.addEventListener('pointerleave', leave)
    let sx = 0, so = 0, lx = 0, lt = 0, vel = 0, moved = false
    const move = (e: PointerEvent) => { const n = performance.now(); if (Math.abs(e.clientX - sx) > 3) moved = true; offset = so + (e.clientX - sx); vel = ((e.clientX - lx) / Math.max(1, n - lt)) * 1000; lx = e.clientX; lt = n }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); dragging = false; momentum = vel; r.style.cursor = ''; setTimeout(() => (moved = false), 5) }
    const down = (e: PointerEvent) => { if (!draggable || (e.pointerType === 'mouse' && e.button)) return; dragging = true; momentum = null; sx = lx = e.clientX; lt = performance.now(); so = offset; vel = 0; r.style.cursor = 'grabbing'; window.addEventListener('pointermove', move); window.addEventListener('pointerup', up) }
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation() } }
    r.addEventListener('pointerdown', down); r.addEventListener('click', click, true)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); r.removeEventListener('pointerenter', enter); r.removeEventListener('pointerleave', leave); r.removeEventListener('pointerdown', down); r.removeEventListener('click', click, true) }
  }, [velocity, hoverFactor, reverse, draggable, gap])

  return (
    <div ref={root} className={cn('relative flex overflow-hidden', draggable && 'cursor-grab touch-pan-y select-none', className)}>
      <div ref={track} className="flex shrink-0 will-change-transform" style={{ gap }}>
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} className="flex shrink-0" style={{ gap }} aria-hidden={i > 0 || undefined}>{children}</div>
        ))}
      </div>
    </div>
  )
}
