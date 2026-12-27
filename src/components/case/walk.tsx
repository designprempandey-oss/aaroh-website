import * as React from 'react'
import { motion, AnimatePresence, useInView, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from 'motion/react'
import { dims, shot, type WalkData, type WalkPage } from '@/cases/types'
import { Btn } from '@/components/kit'
import { useLook } from './viewer'
import { useCalm } from '@/lib/calm'
import { useMedia } from '@/lib/media'
import { cn } from '@/lib/utils'
import { EASE_OUT, UI } from '@/lib/motion'

/* A walk through a page. You read on the right; on the left the page itself moves
   to the part you are reading about, and a selection frame lands on it, the way it
   would in the design file. Everything follows the scroll: there is no state to
   get stuck in, and scrolling back walks back.

   A walk can also go through several pages. Then the window has a tab for each,
   and every stop has a few moments that are taken in turn. */

type Stop = { step: number; page: number; key: string }
const glide = { stiffness: 120, damping: 24, mass: 0.7 }
const LINE = 0.36 // how far down the screen you are "reading", as a share of its height

export function Walk({ walk }: { walk: WalkData }) {
  const wide = useMedia('(min-width: 1024px)')
  const root = React.useRef<HTMLDivElement>(null)
  const items = React.useRef<(HTMLLIElement | null)[]>([])
  const near = useInView(root, { once: true, margin: '1200px 0px' })
  /* every stop, flat: a step with three moments is three stops */
  const stops = React.useMemo<Stop[]>(() => walk.stops.flatMap((s, step) => (s.moments ? s.moments.map(([, , key]) => ({ step, page: s.page ?? 0, key })) : [{ step, page: s.page ?? 0, key: s.at! }])), [walk])
  const first = React.useMemo(() => walk.stops.map((_, i) => stops.findIndex((s) => s.step === i)), [stops, walk])
  /* where the reader is: the stop, and how far through it (3.4 = 40% into the fourth) */
  const pos = useMotionValue(0)
  const [at, setAt] = React.useState(0)
  useMotionValueEvent(pos, 'change', (v) => { const i = Math.min(stops.length - 1, Math.floor(v)); setAt((o) => (o === i ? o : i)) })
  React.useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const line = window.innerHeight * (window.innerWidth >= 1024 ? LINE : 0.66)
      let i = 0; const r = items.current.map((el) => el!.getBoundingClientRect())
      for (let k = 0; k < r.length; k++) if (r[k].top <= line) i = k
      const n = walk.stops[i].moments?.length ?? 1, f = Math.min(0.999, Math.max(0, (line - r[i].top) / r[i].height))
      pos.set(first[i] + f * n)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on) } else { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) } }, { rootMargin: '20% 0px' })
    io.observe(root.current!)
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [first, pos, walk])
  const go = (stop: number) => {
    const s = stops[stop], el = items.current[s.step]!, n = walk.stops[s.step].moments?.length ?? 1, r = el.getBoundingClientRect()
    const line = window.innerHeight * (wide ? LINE : 0.66)
    window.scrollTo({ top: window.scrollY + r.top + ((stop - first[s.step] + 0.12) / n) * r.height - line, behavior: 'smooth' })
  }
  const now = stops[at], page = walk.pages[now.page]
  return (
    <div ref={root} className="grid grid-cols-[minmax(0,1fr)] gap-x-12 lg:grid-cols-[minmax(0,1fr)_minmax(270px,330px)] xl:gap-x-16">
      {/* the page */}
      <div className="sticky top-[84px] z-[2] h-[46svh] self-start max-lg:-mx-5 max-lg:bg-paper max-lg:px-5 max-lg:before:absolute max-lg:before:inset-x-0 max-lg:before:-top-24 max-lg:before:h-24 max-lg:before:bg-paper max-lg:after:pointer-events-none max-lg:after:absolute max-lg:after:inset-x-0 max-lg:after:top-full max-lg:after:h-6 max-lg:after:bg-linear-to-b max-lg:after:from-paper max-lg:after:to-transparent md:max-lg:-mx-10 md:max-lg:px-10 lg:top-[92px] lg:h-[min(calc(100svh-124px),780px)]">
        <div className="canvas relative flex h-full gap-4 overflow-hidden rounded-card border border-line p-2.5 md:p-5" style={{ ['--tone' as string]: page.tone }}>
          <Window walk={walk} page={page} pos={pos} stops={stops} at={at} live={near} wide={wide} go={(p) => go(stops.findIndex((s) => s.page === p))} />
          {wide && near && <Mini key={page.tab} page={page} pos={pos} stops={stops} at={at} go={go} />}
        </div>
      </div>
      {/* the notes */}
      <ol className="relative">
        {walk.stops.map((s, i) => {
          const on = now.step === i
          return (
            <li key={s.title} ref={(el) => { items.current[i] = el }} className="pb-12 last:pb-0 lg:pb-16" style={{ minHeight: `${s.moments ? 34 + s.moments.length * 18 : wide ? 58 : 52}svh` }}>
              <div className="sticky top-[calc(84px+46svh+22px)] lg:top-[26svh]">
                <div className="flex items-center gap-3">
                  <motion.i aria-hidden="true" initial={false} animate={{ width: on ? 26 : 10, backgroundColor: on ? 'var(--orange)' : 'var(--line-2)' }} transition={UI} className="block h-[2px] shrink-0 rounded-full" />
                  <h3 className={cn('t-heading transition-colors duration-200', on ? 'text-ink' : 'text-muted')}>{s.title}</h3>
                </div>
                <p className={cn('t-body mt-2.5 transition-colors duration-200', on ? 'text-ink-2' : 'text-muted')}>{s.body}</p>
                {s.moments && (
                  <ul className="mt-4 flex flex-col gap-0.5">
                    {s.moments.map(([name, line], k) => {
                      const id = first[i] + k, me = at === id
                      return (
                        <li key={name}>
                          <button type="button" aria-pressed={me} onClick={() => go(id)} className="press relative -mx-3 block w-[calc(100%+1.5rem)] rounded-ctl px-3 py-2 text-left">
                            {me && <motion.span layoutId={`walk-${walk.pages[0].tab}`} transition={UI} aria-hidden="true" className="absolute inset-0 rounded-ctl bg-fill-h" />}
                            <span className={cn('t-label relative block', me ? 'text-ink' : 'text-muted')}>{name}</span>
                            <span className="t-small relative block text-muted">{line}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** The browser window: tabs when there are several pages, the page itself, and what is selected. */
function Window({ walk, page, pos, stops, at, live, wide, go }: { walk: WalkData; page: WalkPage; pos: MotionValue<number>; stops: Stop[]; at: number; live: boolean; wide: boolean; go: (page: number) => void }) {
  const look = useLook(), dark = page.dark, many = walk.pages.length > 1
  const here = page.parts.findIndex(([k]) => k === stops[at].key), [key, name] = page.parts[Math.max(0, here)], [w, h] = dims(key)
  const box = React.useRef<HTMLDivElement>(null)
  return (
    <div className={cn('relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-tile border transition-colors duration-300', dark ? 'border-white/12 bg-[#17171a]' : 'border-black/10 bg-white')}>
      <div className={cn('flex h-9 shrink-0 items-center gap-3 border-b px-3 transition-colors duration-300 md:h-10', dark ? 'border-white/10 text-white/70' : 'border-black/[.07] text-black/60')}>
        <span aria-hidden="true" className="flex gap-1.5">{[0, 1, 2].map((k) => <i key={k} className={cn('size-2 rounded-full transition-colors duration-300', dark ? 'bg-white/20' : 'bg-black/15')} />)}</span>
        {many ? (
          <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]" role="group" aria-label="Pages">
            {walk.pages.map((p, i) => <button key={p.tab} type="button" aria-pressed={p === page} onClick={() => go(i)} className={cn('press relative h-7 shrink-0 rounded-tag px-2.5 text-[12px] font-medium tracking-[-0.01em]', p === page ? (dark ? 'text-white' : 'text-black') : dark ? 'hover:text-white' : 'hover:text-black')}>{p === page && <motion.span layoutId="walk-tab" transition={UI} aria-hidden="true" className={cn('absolute inset-0 rounded-tag', dark ? 'bg-white/12' : 'bg-black/[.07]')} />}<span className="relative">{p.tab}</span></button>)}
          </div>
        ) : <span className="mx-auto truncate pr-9 text-[11.5px]">{page.url}</span>}
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden" style={{ background: dark ? '#0d0d0f' : '#fff' }}>
        <AnimatePresence initial={false}>
          <motion.div key={page.tab} className="absolute inset-0" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
            {live && <Stack page={page} pos={pos} stops={stops} zoom={wide ? 1 : 1.35} />}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* what is selected, and its real size in the design */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
        <span className="t-micro inline-flex h-7 items-center gap-2 overflow-hidden rounded-full bg-black/75 px-3 text-white backdrop-blur-md">
          <AnimatePresence mode="popLayout" initial={false}><motion.span key={key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: EASE_OUT }} className="whitespace-nowrap">{name}<span className="ml-2 text-white/60 max-md:hidden">{w} × {h}</span></motion.span></AnimatePresence>
        </span>
        <Btn size="sm" kind="solid" data-sound="none" label={`Look closer: ${name}`} className="pointer-events-auto !h-7 !bg-black/75 !px-3 !text-[12px] !text-white backdrop-blur-md hover:!bg-black" onClick={() => look(page.parts.map(([k, n]) => shot(k, n, `${many ? page.tab + ': ' : ''}${n}`)), Math.max(0, here), box.current)}>Look closer</Btn>
      </div>
    </div>
  )
}

/** Where each part of a page sits, at a given width. */
function place(page: WalkPage, width: number) {
  let y = 0
  return page.parts.map(([k]) => { const [w, h] = dims(k), height = (h * width) / w, top = y; y += height; return { k, top, height } })
}
/** How far down the page has moved at `v`: a short part sits in the middle, a tall one is read top to bottom. */
function aim(spots: ReturnType<typeof place>, stops: Stop[], v: number, view: number) {
  const i = Math.min(stops.length - 1, Math.max(0, Math.floor(v))), s = spots.find((p) => p.k === stops[i].key); if (!s) return null
  const end = spots[spots.length - 1].top + spots[spots.length - 1].height, pad = 18, room = view - pad * 2
  const t = s.height <= room ? s.top - (view - s.height) / 2 : s.top - pad + Math.min(1, (v - i) * 1.15) * (s.height - room)
  return { y: Math.min(Math.max(0, end - view), Math.max(0, t)), s }
}

/** The page, whole, moving behind the window; the selection frame moves on it. */
function Stack({ page, pos, stops, zoom }: { page: WalkPage; pos: MotionValue<number>; stops: Stop[]; zoom: number }) {
  const el = React.useRef<HTMLDivElement>(null), calm = useCalm()
  const [size, setSize] = React.useState<[number, number]>([0, 0])
  React.useLayoutEffect(() => { const p = el.current!; const m = () => setSize([p.clientWidth, p.clientHeight]); m(); const ro = new ResizeObserver(m); ro.observe(p); return () => ro.disconnect() }, [])
  const W = size[0] * zoom, spots = React.useMemo(() => place(page, W), [page, W])
  const y = useSpring(0, glide), top = useSpring(0, glide), height = useSpring(0, glide), started = React.useRef(0)
  const above = useTransform(top, (t) => t - 7000), below = useTransform([top, height], ([t, h]: number[]) => t + h)
  const veil = page.dark ? 'rgb(8 8 10 / .62)' : 'rgb(255 255 255 / .66)'
  const read = React.useCallback((v: number) => {
    if (!W) return
    const a = aim(spots, stops, v, size[1]); if (!a) return
    const set = (m: MotionValue<number>, n: number) => (calm || started.current !== W ? m.jump(n) : m.set(n))
    set(y, -a.y); set(top, a.s.top); set(height, a.s.height); started.current = W
  }, [W, spots, stops, size, calm, y, top, height])
  React.useLayoutEffect(() => read(pos.get()), [read, pos])
  useMotionValueEvent(pos, 'change', read)
  return (
    <div ref={el} className="absolute inset-0 overflow-hidden">
      <motion.div className="absolute top-0 will-change-transform" style={{ y, width: W, left: (size[0] - W) / 2 }}>
        {W > 0 && spots.map((s) => <img key={s.k} src={shot(s.k).src} alt="" width={dims(s.k)[0]} height={dims(s.k)[1]} decoding="async" draggable={false} className="block w-full" style={{ height: s.height }} />)}
        {/* everything else steps back: two flat sheets that only slide, so nothing repaints */}
        <motion.i aria-hidden="true" className="absolute inset-x-0 top-0 h-[7000px]" style={{ y: above, background: veil }} />
        <motion.i aria-hidden="true" className="absolute inset-x-0 top-0 h-[7000px]" style={{ y: below, background: veil }} />
        <motion.span aria-hidden="true" className="absolute inset-x-0 top-0" style={{ y: top, height }}>
          <span className="absolute border-[1.5px] border-orange" style={{ inset: `3px ${3 + (W - size[0]) / 2}px` }}>
            {['-left-1 -top-1', '-right-1 -top-1', '-bottom-1 -left-1', '-bottom-1 -right-1'].map((c) => <i key={c} className={cn('absolute size-[7px] border-[1.5px] border-orange bg-white', c)} />)}
          </span>
        </motion.span>
      </motion.div>
    </div>
  )
}

/** The whole page at a glance: where you are on it, and a way to any part of the walk. */
const MINI = 46
function Mini({ page, pos, stops, at, go }: { page: WalkPage; pos: MotionValue<number>; stops: Stop[]; at: number; go: (stop: number) => void }) {
  const spots = React.useMemo(() => place(page, MINI), [page]), calm = useCalm()
  const el = React.useRef<HTMLDivElement>(null)
  const total = spots[spots.length - 1].top + spots[spots.length - 1].height
  const top = useSpring(spots[0].top, glide), height = useSpring(spots[0].height, glide)
  const [room, setRoom] = React.useState(600)
  React.useLayoutEffect(() => { const p = el.current!.parentElement!; const m = () => setRoom(p.clientHeight - 40); m(); const ro = new ResizeObserver(m); ro.observe(p); return () => ro.disconnect() }, [])
  const read = React.useCallback((v: number) => { const s = spots.find((p) => p.k === stops[Math.min(stops.length - 1, Math.max(0, Math.floor(v)))].key); if (!s) return; if (calm) { top.jump(s.top); height.jump(s.height) } else { top.set(s.top); height.set(s.height) } }, [spots, stops, top, height, calm])
  React.useLayoutEffect(() => read(pos.get()), [read, pos]); useMotionValueEvent(pos, 'change', read)
  /* a very long page slides behind its own strip */
  const slide = useTransform(top, (t) => (total <= room ? 0 : -Math.min(total - room, Math.max(0, t - room / 2 + 20))))
  return (
    <motion.div ref={el} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="relative shrink-0 self-center overflow-hidden rounded-[6px]" style={{ width: MINI, height: Math.min(total, room) }}>
      <motion.div style={{ y: slide }} className="relative">
        {spots.map((s) => {
          const id = stops.findIndex((q) => q.key === s.k)
          return <button key={s.k} type="button" tabIndex={-1} disabled={id < 0} onClick={() => go(id)} className={cn('block w-full transition-opacity duration-200', id === at ? 'opacity-100' : 'opacity-45 enabled:hover:opacity-80')} style={{ height: s.height }}><img src={shot(s.k).src} alt="" loading="lazy" decoding="async" draggable={false} className="block size-full" /></button>
        })}
        <motion.span className="pointer-events-none absolute inset-x-0 top-0 rounded-[4px] border-[1.5px] border-orange" style={{ y: top, height }} />
      </motion.div>
    </motion.div>
  )
}
