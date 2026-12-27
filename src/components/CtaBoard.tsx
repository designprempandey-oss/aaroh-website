import * as React from 'react'
import { useInView } from 'motion/react'
import { Video01Icon, FileValidationIcon, Calendar03Icon, Shield01Icon, FigmaIcon, UserIcon } from '@hugeicons/core-free-icons'
import { IconTile } from '@/components/kit'
import { useCalm } from '@/lib/calm'
import { sfx, scaleNote } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* The promises beside the last call to action, as cards on a board.
   One small physics loop moves all of them, so they behave like one material:
   they are dealt out from the middle, one at a time they slide into a free
   block, and when you pick one up the others lean out of its way. Let go with
   some speed and it carries on to where it was heading. */
const CARDS = [
  { icon: Video01Icon, tone: 'var(--blue)', title: '15-minute call', body: 'Your site, on screen. No slides.' },
  { icon: FileValidationIcon, tone: 'var(--green)', title: 'Proposal in 24h', body: 'Fixed scope, fixed price' },
  { icon: Calendar03Icon, tone: 'var(--violet)', title: 'Start this week', body: 'First direction in days' },
  { icon: Shield01Icon, tone: 'var(--red)', title: 'Week-one refund', body: 'Not right? Every dollar back' },
  { icon: FigmaIcon, tone: 'var(--orange)', title: 'Every file is yours', body: 'Figma, Framer, source' },
  { icon: UserIcon, tone: 'var(--blue)', title: 'Founder-led', body: 'You work with Prem, not a rep' },
]
const ROWS = 4, GAP = 12, START = { 3: [0, 2, 4, 6, 8, 10], 2: [0, 1, 3, 4, 6, 7] } as const
const K = 185, C = 2 * Math.sqrt(K) * 0.76 /* one spring for everything: quick, with one soft settle */
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
type Body = { x: number; y: number; vx: number; vy: number; r: number; lift: number; from: number; at: number; wait: number; landing: boolean }

export function CtaBoard({ className }: { className?: string }) {
  const area = React.useRef<HTMLDivElement>(null), els = React.useRef<(HTMLLIElement | null)[]>([]), slots = React.useRef<(HTMLSpanElement | null)[]>([])
  const [size, setSize] = React.useState({ w: 0, h: 0 }), cols = size.w && size.w < 460 ? 2 : 3
  const calm = useCalm(), inView = useInView(area, { margin: '-8%' }), met = useInView(area, { margin: '-25%', once: true })
  const w = Math.max(0, (size.w - GAP * (cols - 1)) / cols), h = Math.max(0, (size.h - GAP * (ROWS - 1)) / ROWS)
  const g = React.useRef({ cols, w, h, W: 0, H: 0 }); g.current = { cols, w, h, W: size.w, H: size.h }
  const cells = React.useRef<number[]>([...START[3]]), bodies = React.useRef<Body[]>([]), top = React.useRef(10)
  const drag = React.useRef<{ i: number; dx: number; dy: number; px: number; py: number; t: number; vx: number; vy: number; moved: boolean; id: number } | null>(null)
  const place = (k: number) => { const { cols, w, h } = g.current; return { x: (k % cols) * (w + GAP), y: Math.floor(k / cols) * (h + GAP) } }

  React.useLayoutEffect(() => { const el = area.current!; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect() }, [])
  /* a different number of columns is a different board: lay it out again */
  React.useLayoutEffect(() => {
    if (!size.w) return
    cells.current = [...START[cols]]
    const cx = size.w / 2 - w / 2, cy = size.h / 2 - h / 2, dealt = bodies.current.length > 0
    bodies.current = CARDS.map((_, i) => { const p = dealt || calm ? place(cells.current[i]) : { x: cx, y: cy }; return { ...p, vx: 0, vy: 0, r: dealt || calm ? 0 : (i - 2.5) * 5, lift: 0, from: -1, at: 0, wait: i * 0.075, landing: false } })
    draw()
  }, [cols, size.w > 0]) // eslint-disable-line react-hooks/exhaustive-deps

  const draw = () => bodies.current.forEach((b, i) => {
    const el = els.current[i]; if (!el) return
    el.style.transform = `translate3d(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px,0) rotate(${b.r.toFixed(2)}deg) scale(${(1 + b.lift * 0.045).toFixed(4)})`
    ;(el.firstElementChild as HTMLElement).style.opacity = clamp(b.lift, 0, 1).toFixed(3)
  })
  const light = (k: number) => slots.current.forEach((s, i) => s?.toggleAttribute('data-on', i === k))
  /** put card i in block k; whoever is there takes the block it came from */
  const move = (i: number, k: number) => {
    const c = cells.current, other = c.indexOf(k); if (c[i] === k) return false
    bodies.current[i].from = c[i]; bodies.current[i].at = performance.now()
    if (other >= 0) { c[other] = c[i]; bodies.current[other].at = performance.now() }
    c[i] = k; return other >= 0
  }

  /* the loop: it only runs while the board is on screen */
  React.useEffect(() => {
    if (!inView || !size.w) return
    if (calm) { bodies.current.forEach((b, i) => Object.assign(b, place(cells.current[i]), { vx: 0, vy: 0, r: 0, lift: 0 })); draw(); if (!drag.current) return }
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const { w, h } = g.current, dt = Math.min(1 / 24, (t - last) / 1000); last = t
      const n = Math.max(1, Math.ceil(dt / (1 / 120))), s = dt / n, d = drag.current?.moved ? drag.current : null, held = d ? bodies.current[d.i] : null
      if (met) bodies.current.forEach((b, i) => {
        if (b.wait > 0) { b.wait -= dt; return }
        const home = place(cells.current[i])
        if (d?.i === i) {
          /* in the hand: exactly under the pointer, tilting with the speed of the swing */
          b.x = d.px - d.dx; b.y = d.py - d.dy; b.vx = d.vx; b.vy = d.vy; d.vx *= 0.9; d.vy *= 0.9
          b.r += (clamp(d.vx * 0.014, -9, 9) - b.r) * Math.min(1, dt * 12); b.lift += (1 - b.lift) * Math.min(1, dt * 14)
          return
        }
        let tx = home.x, ty = home.y
        if (held) { const ex = (home.x - held.x) / w, ey = (home.y - held.y) / h, q = Math.hypot(ex, ey); if (q > 0.02 && q < 1.35) { const p = (1 - q / 1.35) ** 2 * 34; tx += (ex / q) * p; ty += (ey / q) * p } }
        for (let k = 0; k < n; k++) { b.vx += ((tx - b.x) * K - b.vx * C) * s; b.vy += ((ty - b.y) * K - b.vy * C) * s; b.x += b.vx * s; b.y += b.vy * s }
        const far = Math.hypot(home.x - b.x, home.y - b.y), near = held ? 0 : clamp((far / w) * 1.5, 0, 0.75)
        b.lift += (near - b.lift) * Math.min(1, dt * 10); b.r += (clamp(b.vx * 0.006, -3, 3) - b.r) * Math.min(1, dt * 10)
        if (b.landing && far < 8) { b.landing = false; sfx('land') }
      })
      draw(); raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [inView, met, calm, size.w, size.h]) // eslint-disable-line react-hooks/exhaustive-deps

  /* left alone, a card slides into a free block: always the one that has waited longest, never straight back */
  React.useEffect(() => {
    if (!inView || !met || calm) return
    const one = () => {
      if (drag.current) return
      const { cols } = g.current, c = cells.current, taken = new Set(c), can: [number, number][] = []
      c.forEach((k, i) => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (k % cols) + a, y = Math.floor(k / cols) + b, q = y * cols + x; if (x >= 0 && x < cols && y >= 0 && y < ROWS && !taken.has(q) && bodies.current[i].from !== q) can.push([i, q]) } })
      can.sort((a, b) => bodies.current[a[0]].at - bodies.current[b[0]].at); const pick = can[Math.floor(Math.random() * Math.min(3, can.length))]
      if (pick) { els.current[pick[0]]!.style.zIndex = String(++top.current); move(...pick) }
    }
    let again = 0; const t = setInterval(() => { one(); if (Math.random() < 0.4) again = window.setTimeout(one, 170) }, 1700)
    return () => { clearInterval(t); clearTimeout(again) }
  }, [inView, met, calm])

  const local = (e: React.PointerEvent) => { const r = area.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const under = (x: number, y: number) => { const { cols, w, h } = g.current; return clamp(Math.floor((y + h / 2) / (h + GAP)), 0, ROWS - 1) * cols + clamp(Math.floor((x + w / 2) / (w + GAP)), 0, cols - 1) }
  const down = (i: number) => (e: React.PointerEvent) => {
    if (e.button) return
    const [x, y] = local(e), b = bodies.current[i]; b.wait = 0
    drag.current = { i, dx: x - b.x, dy: y - b.y, px: x, py: y, t: e.timeStamp, vx: 0, vy: 0, moved: false, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId)
  }
  const over = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return
    const [x, y] = local(e), dt = Math.max(8, e.timeStamp - d.t) / 1000
    if (!d.moved) { if (Math.hypot(x - d.px, y - d.py) < 5) return; d.moved = true; els.current[d.i]!.style.zIndex = String(++top.current); els.current[d.i]!.dataset.held = ''; sfx('lift') }
    d.vx = d.vx * 0.6 + ((x - d.px) / dt) * 0.4; d.vy = d.vy * 0.6 + ((y - d.py) / dt) * 0.4; d.px = x; d.py = y; d.t = e.timeStamp
    const k = under(x - d.dx, y - d.dy); light(k); if (move(d.i, k)) sfx('make-room')
    if (calm) { const b = bodies.current[d.i]; b.x = x - d.dx; b.y = y - d.dy; draw() }
  }
  const up = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return
    drag.current = null; light(-1); const b = bodies.current[d.i]; delete els.current[d.i]!.dataset.held
    /* a tap: it hops, to say it can be picked up */
    if (!d.moved) { if (!calm) { b.vy = -330; b.lift = 0.6 } sfx('step', { transpose: scaleNote(d.i) }); return }
    if (e.timeStamp - d.t > 80) { d.vx = 0; d.vy = 0 }
    b.vx = clamp(d.vx, -2200, 2200); b.vy = clamp(d.vy, -2200, 2200); b.landing = true; move(d.i, under(b.x + b.vx * 0.13, b.y + b.vy * 0.13))
    if (calm) { bodies.current.forEach((q, i) => Object.assign(q, place(cells.current[i]))); draw() }
  }
  return (
    <div ref={area} data-dw-skip className={cn('relative h-[560px] md:h-[580px]', className)}>
      {size.w > 0 && Array.from({ length: cols * ROWS }, (_, k) => { const p = place(k); return <span key={k} ref={(e) => { slots.current[k] = e }} aria-hidden="true" className="absolute rounded-card border border-dashed border-[rgb(255_225_207/.6)] bg-[rgb(150_40_0/.12)] transition-[background-color,border-color] duration-150 data-on:border-white data-on:bg-white/20" style={{ left: p.x, top: p.y, width: w, height: h }} /> })}
      <ul aria-label="What you get">
        {CARDS.map((c, i) => (
          <li key={c.title} ref={(e) => { els.current[i] = e }} data-sound="none" onPointerDown={down(i)} onPointerMove={over} onPointerUp={up} onPointerCancel={up}
            className="absolute left-0 top-0 cursor-grab touch-pan-y select-none will-change-transform data-held:cursor-grabbing" style={{ width: w, height: h, visibility: size.w ? 'visible' : 'hidden' }}>
            <span aria-hidden="true" className="absolute inset-0 rounded-card opacity-0 shadow-[0_30px_50px_-18px_rgb(60_16_0/.55)]" />
            <div className="relative flex h-full flex-col items-start rounded-card border border-line bg-card p-3.5 shadow-[0_1px_2px_rgb(60_16_0/.12)] md:p-5">
              <IconTile icon={c.icon} tone={c.tone} size={cols === 2 ? 'sm' : 'md'} />
              <span className="mt-auto block text-[14.5px] font-semibold leading-tight tracking-[-0.02em] md:text-[16px]">{c.title}</span>
              <span className="mt-1 block text-[12.5px] leading-snug text-muted md:text-[13px]">{c.body}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
