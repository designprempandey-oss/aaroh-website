import * as React from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, animate, useMotionValue } from 'motion/react'
import { Btn, Loop, type Media } from '@/components/kit'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { backdrop, EASE_OUT, D } from '@/lib/motion'
import { isCalm } from '@/lib/calm'

/* Look closer. Any picture on a case page opens into this viewer, growing from
   where it stood and going back there. Arrow keys, swipes or the buttons move
   through the rest of its set. A picture taller than the screen scrolls. */

type Look = Media & { cap?: string }
type Open = (list: Look[], at: number, from: Element | null) => void
const Ctx = React.createContext<Open>(() => {})
export const useLook = () => React.useContext(Ctx)

export function LookProvider({ children }: { children: React.ReactNode }) {
  const [st, setSt] = React.useState<{ list: Look[]; at: number; from: DOMRect | null } | null>(null)
  const back = React.useRef<HTMLElement | null>(null)
  const open = React.useCallback<Open>((list, at, from) => {
    back.current = document.activeElement as HTMLElement | null
    sfx('look-closer'); setSt({ list, at, from: from?.getBoundingClientRect() ?? null })
  }, [])
  const close = React.useCallback(() => { sfx('step-back'); setSt(null); back.current?.focus?.({ preventScroll: true }) }, [])
  return (
    <Ctx.Provider value={open}>
      {children}
      {createPortal(<AnimatePresence>{st && <Viewer key="viewer" {...st} onAt={(at) => setSt((s) => s && { ...s, at, from: null })} onClose={close} />}</AnimatePresence>, document.body)}
    </Ctx.Provider>
  )
}

function Viewer({ list, at, from, onAt, onClose }: { list: Look[]; at: number; from: DOMRect | null; onAt: (i: number) => void; onClose: () => void }) {
  const m = list[at], many = list.length > 1
  const box = React.useRef<HTMLDivElement>(null), root = React.useRef<HTMLDivElement>(null)
  const [dir, setDir] = React.useState(0)
  const x = useMotionValue(0), y = useMotionValue(0), s = useMotionValue(1)
  const start = React.useRef(from)
  /* grow from the picture it came from */
  React.useLayoutEffect(() => {
    const f = start.current, el = box.current
    if (!f || !el || isCalm()) return
    const r = el.getBoundingClientRect(), k = f.width / r.width
    x.set(f.left + f.width / 2 - (r.left + r.width / 2)); y.set(f.top - r.top - (r.height * (1 - k)) / 2); s.set(k)
    const t = { type: 'spring', visualDuration: 0.42, bounce: 0.12 } as const
    const runs = [animate(x, 0, t), animate(y, 0, t), animate(s, 1, t)]
    return () => runs.forEach((a) => a.stop())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const step = React.useCallback((d: number) => { if (!many) return; setDir(d); sfx(d < 0 ? 'back' : 'forward'); onAt((at + d + list.length) % list.length) }, [at, list.length, many, onAt])
  React.useEffect(() => {
    root.current?.focus({ preventScroll: true })
    const html = document.documentElement, was = html.style.overflow; html.style.overflow = 'hidden'
    return () => { html.style.overflow = was }
  }, [])
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() } else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1)
      /* the keyboard stays inside while it is open */
      else if (e.key === 'Tab') { const f = [...root.current!.querySelectorAll<HTMLElement>('button,a[href],[tabindex="0"]')]; const i = f.indexOf(document.activeElement as HTMLElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus() }
    }
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true)
  }, [onClose, step])
  const cap = m.cap ?? m.alt
  return (
    <motion.div ref={root} role="dialog" aria-modal="true" aria-label={cap || 'Picture'} tabIndex={-1} className="fixed inset-0 z-[120] flex flex-col bg-paper/85 outline-none backdrop-blur-2xl" {...backdrop}>
      <button type="button" tabIndex={-1} aria-hidden="true" data-sound="none" onClick={onClose} className="absolute inset-0 cursor-zoom-out" />
      <div className="relative flex shrink-0 items-center justify-between gap-4 px-4 py-3 md:px-6 md:py-4">
        <p className="t-small min-w-0 text-ink">{cap}</p>
        <div className="flex shrink-0 items-center gap-1.5">
          {many && <><span className="t-micro mr-2 text-muted">{at + 1} / {list.length}</span><Btn size="sm" dir="left" label="Previous picture" data-sound="none" onClick={() => step(-1)} /><Btn size="sm" dir="right" label="Next picture" data-sound="none" onClick={() => step(1)} /></>}
          <Btn size="sm" kind="solid" data-sound="none" onClick={onClose} className="ml-1.5">Close</Btn>
        </div>
      </div>
      <div className="pointer-events-none relative min-h-0 flex-1 px-4 pb-5 md:px-6 md:pb-7">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={m.src} custom={dir} className="absolute inset-x-4 bottom-5 top-0 grid place-items-center overflow-y-auto overscroll-contain [scrollbar-width:none] md:inset-x-6 md:bottom-7"
            initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0, transition: { duration: D.fast, ease: EASE_OUT } }} exit={{ opacity: 0, x: dir * -40, transition: { duration: D.quick, ease: EASE_OUT } }}>
            <motion.div ref={box} drag={many ? 'x' : false} dragSnapToOrigin dragElastic={0.5} dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 80 || Math.abs(i.velocity.x) > 500) step(i.offset.x < 0 ? 1 : -1) }}
              className={cn('pointer-events-auto overflow-hidden rounded-tile border border-line bg-card', many && 'cursor-grab active:cursor-grabbing')}
              style={{ x, y, scale: s, aspectRatio: String(m.r), width: m.r < 1.05 && m.r > 0.4 ? `min(100%, calc((100svh - 110px) * ${m.r}))` : `min(100%, 1240px, max(calc((100svh - 110px) * ${m.r}), min(100%, 960px)))` }}>
              {m.video ? <Loop m={m} fit="contain" /> : <img src={m.src} alt={m.alt ?? ''} draggable={false} className="block size-full" />}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
