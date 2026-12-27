import * as React from 'react'
import { AnimatePresence, animate, motion, useMotionValue, usePresence, useTransform, type AnimationPlaybackControls } from 'motion/react'
import { Btn, Loop, type Media } from '@/components/kit'
import { isCalm } from '@/lib/calm'
import { D, EASE_OUT } from '@/lib/motion'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* Look closer: the one viewer for the whole site. A picture grows out of the place it
   stands on the page and goes back there when you close it, even halfway through.
   Arrow keys, a swipe or the buttons move through its set; pull it down, press
   outside it or press Escape to let it go. A picture taller than the screen scrolls. */

export type Look = Media & { cap?: string; /** a word after the name */ kind?: string; /** a small copy that is already here, to show while the full one arrives */ thumb?: string }

const GROW = { type: 'spring', visualDuration: 0.44, bounce: 0.12 } as const
const BACK = { type: 'spring', visualDuration: 0.34, bounce: 0 } as const
const ROUND = 18

export function Viewer({ list, at, spot, onAt, onClose, onGone, strip }: {
  list: Look[]; at: number
  /** where a picture stands on the page now, if it can be seen */
  spot: (i: number) => DOMRect | null
  onAt: (i: number) => void; onClose: () => void
  /** it is back in its place */
  onGone?: () => void
  /** small pictures of the whole set along the bottom */
  strip?: boolean
}) {
  const m = list[at], many = list.length > 1, tall = m.r < 0.4
  const [here, leave] = usePresence()
  const root = React.useRef<HTMLDivElement>(null), box = React.useRef<HTMLDivElement | null>(null), row = React.useRef<HTMLDivElement>(null)
  const [dir, setDir] = React.useState(0)
  const x = useMotionValue(0), y = useMotionValue(0), s = useMotionValue(1), round = useMotionValue(ROUND), veil = useMotionValue(0), shown = useMotionValue(1)
  /* pulling it away lets the page through again */
  const dim = useTransform([veil, y], ([v, d]: number[]) => v * (1 - Math.min(1, Math.abs(d) / 620) * 0.8))
  const now = React.useRef({ at, spot, onGone }); now.current = { at, spot, onGone }

  /** the offset and size that put the picture exactly on `f` (measured without its own transform) */
  const stand = (f: DOMRect) => {
    const el = box.current!, p = el.offsetParent as HTMLElement, r = p.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, k = f.width / w
    return { x: f.left + f.width / 2 - (r.left + el.offsetLeft - p.scrollLeft + w / 2), y: f.top - (r.top + el.offsetTop - p.scrollTop) - (h * (1 - k)) / 2, k }
  }
  React.useLayoutEffect(() => {
    const f = isCalm() ? null : now.current.spot(now.current.at), runs: AnimationPlaybackControls[] = [animate(veil, 1, { duration: D.fast, ease: EASE_OUT })]
    if (f) { const a = stand(f); x.set(a.x); y.set(a.y); s.set(a.k); round.set(10 / a.k); runs.push(animate(x, 0, GROW), animate(y, 0, GROW), animate(s, 1, GROW), animate(round, ROUND, GROW)) }
    else if (!isCalm()) { s.set(0.96); runs.push(animate(s, 1, GROW)) }
    return () => runs.forEach((a) => a.stop())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (here) return
    const f = isCalm() ? null : now.current.spot(now.current.at), runs: AnimationPlaybackControls[] = [animate(veil, 0, { duration: f ? D.fast : D.quick, ease: EASE_OUT })]
    if (f) { const a = stand(f); runs.push(animate(x, a.x, BACK), animate(y, a.y, BACK), animate(s, a.k, BACK), animate(round, 10 / a.k, BACK)) }
    else runs.push(animate(shown, 0, { duration: D.quick, ease: EASE_OUT }))
    let on = true
    Promise.all(runs.map((a) => a.finished)).then(() => { if (!on) return; now.current.onGone?.(); leave() })
    return () => { on = false }
  }, [here]) // eslint-disable-line react-hooks/exhaustive-deps

  const step = React.useCallback((d: number) => { if (!many) return; setDir(d); sfx(d < 0 ? 'back' : 'forward'); onAt((at + d + list.length) % list.length) }, [at, list.length, many, onAt])
  React.useEffect(() => {
    if (!here) return
    root.current?.focus({ preventScroll: true })
    const html = document.documentElement, was = html.style.overflow; html.style.overflow = 'hidden'
    return () => { html.style.overflow = was }
  }, [here])
  React.useEffect(() => {
    if (!here) return
    const k = (e: KeyboardEvent) => {
      e.stopPropagation()
      if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1)
      /* the keyboard stays inside while it is open */
      else if (e.key === 'Tab') { const f = [...root.current!.querySelectorAll<HTMLElement>('button:not([tabindex="-1"]),a[href]')], i = f.indexOf(document.activeElement as HTMLElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus() }
    }
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true)
  }, [here, onClose, step])
  const been = React.useRef(false)
  React.useLayoutEffect(() => { row.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: isCalm() || !been.current ? 'instant' as ScrollBehavior : 'smooth' }); been.current = true }, [at])

  const name = m.cap ?? m.alt, room = strip ? 208 : 110
  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={name || 'Picture'} tabIndex={-1} className={cn('fixed inset-0 z-[120] flex flex-col outline-none', !here && 'pointer-events-none')}>
      <motion.div aria-hidden="true" style={{ opacity: dim }} className="absolute inset-0 bg-paper/85 backdrop-blur-2xl" />
      <button type="button" tabIndex={-1} aria-hidden="true" data-sound="none" onClick={onClose} className="absolute inset-0 cursor-zoom-out" />
      <motion.div style={{ opacity: dim }} className="relative z-[1] flex shrink-0 items-center justify-between gap-4 px-4 py-3 md:px-6 md:py-4">
        <p className="t-small flex min-w-0 text-ink max-md:flex-col md:gap-2">{name}{m.kind && <span className="text-muted">{m.kind}</span>}</p>
        <div className="flex shrink-0 items-center gap-1.5">
          {many && <><span className="t-micro mr-2 text-muted">{at + 1} / {list.length}</span><Btn size="sm" dir="left" label="Previous picture" data-sound="none" onClick={() => step(-1)} /><Btn size="sm" dir="right" label="Next picture" data-sound="none" onClick={() => step(1)} /></>}
          <Btn size="sm" kind="solid" data-sound="none" onClick={onClose} className="ml-1.5">Close</Btn>
        </div>
      </motion.div>
      <div className="pointer-events-none relative min-h-0 flex-1">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={m.src} custom={dir} className={cn('absolute inset-x-4 bottom-5 top-0 grid place-items-center overscroll-contain [scrollbar-width:none] md:inset-x-6 md:bottom-7', tall ? 'overflow-y-auto' : 'overflow-visible')}
            variants={{ in: (d: number) => ({ opacity: 0, x: d * 44 }), on: { opacity: 1, x: 0, transition: { duration: D.fast, ease: EASE_OUT } }, out: (d: number) => ({ opacity: 0, x: d * -44, transition: { duration: D.quick, ease: EASE_OUT } }) }} initial="in" animate="on" exit="out">
            {/* the picture going out must not clear the reference to the one coming in */}
            <motion.div ref={(n) => { if (n) box.current = n }} drag={tall ? (many ? 'x' : false) : true} dragDirectionLock dragSnapToOrigin dragElastic={0.7} dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
              onDrag={(_, i) => { if (Math.abs(i.offset.y) > Math.abs(i.offset.x)) s.set(1 - Math.min(0.22, Math.abs(i.offset.y) / 1500)) }}
              onDragEnd={(_, i) => {
                if (Math.abs(i.offset.y) > Math.abs(i.offset.x)) { if (Math.abs(i.offset.y) > 110 || Math.abs(i.velocity.y) > 600) { onClose(); return } animate(s, 1, BACK); return }
                if (Math.abs(i.offset.x) > 80 || Math.abs(i.velocity.x) > 500) step(i.offset.x < 0 ? 1 : -1)
              }}
              className="pointer-events-auto cursor-grab overflow-hidden border border-line bg-card bg-cover bg-top shadow-[0_40px_90px_-30px_rgb(0_0_0/.45)] active:cursor-grabbing"
              style={{ x, y, scale: s, opacity: shown, borderRadius: round, aspectRatio: String(m.r), backgroundImage: m.thumb ? `url(${m.thumb})` : undefined, width: m.r < 1.05 && !tall ? `min(100%, calc((100svh - ${room}px) * ${m.r}))` : `min(100%, 1240px, max(calc((100svh - ${room}px) * ${m.r}), ${tall ? 'min(100%, 960px)' : '0px'}))` }}>
              {m.video ? <Loop m={m} fit="contain" /> : <img src={m.src} alt={m.alt ?? ''} draggable={false} className="block size-full" />}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      {strip && many && (
        <motion.div ref={row} style={{ opacity: dim }} className="relative z-[1] mx-auto flex max-w-full shrink-0 gap-2 overflow-x-auto px-5 pb-5 pt-1 [scrollbar-width:none]">
          {list.map((p, k) => (
            <button key={p.src} type="button" data-sound="select" aria-label={`Show ${p.cap ?? p.alt}`} aria-current={k === at ? 'true' : undefined} onClick={() => { if (k === at) return; setDir(k > at ? 1 : -1); onAt(k) }}
              className={cn('press h-14 shrink-0 overflow-hidden rounded-[8px] outline-2 outline-offset-2 transition-[opacity,outline-color,transform] duration-150 ease-[var(--ease-ui)]', k === at ? 'opacity-100 outline-ink' : 'opacity-50 outline-transparent hover:opacity-90 focus-visible:opacity-100 focus-visible:outline-orange')} style={{ aspectRatio: String(p.r) }}>
              <img src={p.thumb ?? p.poster ?? p.src} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
            </button>
          ))}
        </motion.div>
      )}
    </div>
  )
}
