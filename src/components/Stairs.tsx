import * as React from 'react'
import logo from '@/assets/aaroh-logo.json'
import { Box, Seen, iso, tint } from '@/components/iso'
import { Dart } from '@/components/kit'
import { isCalm } from '@/lib/calm'
import { sfx, scaleNote } from '@/lib/sfx'

/* Back to top. Aaroh is the climbing half of a raga, seven notes going up, so
   the way back to the top is seven steps. Run the pointer along them and the
   mark hops after you, each step a note higher than the last. Press, and it
   climbs what's left and takes the page with it. */
const N = 7, TREAD = 10, RISE = 5.4, WIDE = 26
const tread = (i: number) => iso(WIDE / 2 - 1, -i * TREAD + TREAD / 2, (i + 1) * RISE)

export function BackToTop({ className }: { className?: string }) {
  const svg = React.useRef<SVGSVGElement>(null), mark = React.useRef<SVGGElement>(null), lit = React.useRef<(SVGGElement | null)[]>([])
  const s = React.useRef({ at: 0, goal: 0, t: 0, from: 0, raf: 0, fast: false, up: 0 })
  const pose = (x: number, y: number, sq = 1, o = 1) => { const m = mark.current; if (!m) return; m.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(2 - sq).toFixed(3)} ${sq.toFixed(3)})`); m.style.opacity = String(o) }
  const light = (i: number) => lit.current.forEach((g, k) => { if (g) g.style.opacity = k <= i ? String(0.25 + (0.75 * (k + 1)) / N) : '0' })
  const run = (now: number) => {
    const c = s.current, hop = c.fast ? 62 : 150
    if (c.up) { /* off the last step, with the page */
      const q = Math.min(1, (now - c.up) / 520), [x, y] = tread(N - 1); pose(x, y - 90 * q * q, 1 + 0.25 * q, 1 - q)
      if (q < 1) { c.raf = requestAnimationFrame(run); return }
      c.up = 0; c.at = c.goal = 0; c.fast = false; c.raf = 0; window.setTimeout(() => { pose(...tread(0)); light(-1) }, 500); return
    }
    if (c.at === c.goal && !c.t) { c.raf = 0; if (c.fast) { c.up = now; c.raf = requestAnimationFrame(run) } return }
    if (!c.t) { c.t = now; c.from = c.at; c.at += Math.sign(c.goal - c.at) }
    const q = Math.min(1, (now - c.t) / hop), [ax, ay] = tread(c.from), [bx, by] = tread(c.at), high = c.fast ? 5 : 9
    pose(ax + (bx - ax) * q, ay + (by - ay) * q - Math.sin(q * Math.PI) * high, q > 0.86 ? 0.9 : 1 + Math.sin(q * Math.PI) * 0.1)
    if (q === 1) { c.t = 0; pose(bx, by); light(c.at); sfx('step', { transpose: scaleNote(c.at), gain: 0.8 }) }
    c.raf = requestAnimationFrame(run)
  }
  const go = (i: number) => { const c = s.current; if (c.fast) return; c.goal = i; if (isCalm()) { c.at = i; pose(...tread(i)); light(i); return } if (!c.raf) c.raf = requestAnimationFrame(run) }
  React.useEffect(() => { pose(...tread(0)); const c = s.current; return () => cancelAnimationFrame(c.raf) }, [])
  const over = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const m = svg.current!.getScreenCTM(); if (!m) return
    const x = (e.clientX - m.e) / m.a, a = tread(0)[0], b = tread(N - 1)[0]; go(Math.max(0, Math.min(N - 1, Math.round(((x - a) / (b - a)) * (N - 1)))))
  }
  const top = () => {
    sfx('to-the-top')
    if (!isCalm()) { const c = s.current; c.fast = true; c.goal = N - 1; if (c.at === N - 1 && !c.t) c.at = N - 2; if (!c.raf) c.raf = requestAnimationFrame(run) }
    window.scrollTo({ top: 0, behavior: isCalm() ? 'instant' : 'smooth' }); document.getElementById('main')?.focus({ preventScroll: true })
  }
  return (
    <button type="button" data-sound="none" onClick={top} onPointerMove={over} onPointerLeave={() => go(0)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) go(N - 1) }} onBlur={() => go(0)}
      className={'group/b relative block w-full overflow-hidden rounded-card border border-line bg-card text-left transition-colors duration-150 ease-[var(--ease-ui)] hover:border-line-2 ' + (className ?? '')} style={{ ['--hairline-plate' as string]: 'var(--card)', ['--accent' as string]: 'var(--orange)' }}>
      <Seen value={{ seen: true }}>
        <svg ref={svg} viewBox="-60 -88 146 112" preserveAspectRatio="xMaxYMid meet" className="block h-auto w-full md:max-lg:h-[190px]" aria-hidden="true">
          {Array.from({ length: N }, (_, j) => N - 1 - j).map((i) => (
            <g key={i}><Box x={0} y={-i * TREAD} w={WIDE} d={TREAD} h={(i + 1) * RISE} r={1.8} /><g ref={(e) => { lit.current[i] = e }} className="transition-opacity duration-200" style={{ opacity: 0 }}><Box x={0} y={-i * TREAD} w={WIDE} d={TREAD} h={(i + 1) * RISE} r={1.8} tone="accent" top={tint(46)} side={tint(12)} /></g></g>
          ))}
          <g ref={mark}><g transform="translate(-7.4 -15.6) scale(.067)"><path d="M84 28 L137 28 L206 226 L15 226 Z" fill="var(--card)" /><path d={logo.mark} fill="var(--orange)" stroke="var(--card)" strokeWidth={14} paintOrder="stroke" /></g></g>
        </svg>
      </Seen>
      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 text-[14px] font-medium tracking-[-0.01em] text-ink">Back to top<Dart dir="up" size={14} className="text-muted" /></span>
      <span className="absolute bottom-4 left-4 hidden max-w-[34ch] text-[13.5px] leading-snug text-muted md:max-lg:block">Aaroh is the part of a raga that climbs. So does this.</span>
    </button>
  )
}
